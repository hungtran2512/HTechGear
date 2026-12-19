import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { initiatePayment, PaymentProvider } from "@/lib/payment";
import { calculateSingleShippingFee, ShippingProvider } from "@/lib/shipping";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { logAudit } from "@/lib/audit";
import { generateOrderCode, safeJsonParse } from "@/lib/format";
import { getClientIp, handleApiError, parsePagination } from "@/lib/api-helpers";

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, "Order must contain at least one item"),
  shippingAddress: z.object({
    recipientName: z.string().trim().min(2),
    phone: z.string().trim().min(8).max(20),
    province: z.string().trim().min(1),
    district: z.string().trim().min(1),
    ward: z.string().trim().min(1),
    street: z.string().trim().min(2),
  }),
  paymentMethod: z.enum(["COD", "BANK_QR", "MOMO", "VNPAY", "CARD"]).default("COD"),
  shippingProvider: z.enum(["GHN", "GHTK", "VIETTEL_POST"]).default("GHN"),
  voucherCode: z.string().trim().optional().nullable(),
  note: z.string().trim().max(500).optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { page, limit, skip } = parsePagination(req.nextUrl.searchParams, 10, 50);

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId: user.id },
        include: {
          items: true,
          paymentTransactions: {
            orderBy: { createdAt: "desc" },
          },
          shipments: {
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.order.count({ where: { userId: user.id } }),
    ]);

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        shippingAddress: safeJsonParse(o.shippingAddressJson, {}),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/orders");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const data = createOrderSchema.parse(body);

    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    let subtotal = 0;
    let totalWeightGrams = 0;
    const preparedItems: Array<{
      productId: string;
      productName: string;
      sku: string;
      price: number;
      quantity: number;
      imageUrl: string | null;
    }> = [];

    for (const item of data.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product not found or inactive: ${item.productId}` },
          { status: 400 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.nameVi} (available: ${product.stock})`,
          },
          { status: 400 }
        );
      }
      const unitPrice = product.salePrice ?? product.price;
      const images = safeJsonParse<string[]>(product.imagesJson, []);
      subtotal += unitPrice * item.quantity;
      totalWeightGrams += 800 * item.quantity;

      preparedItems.push({
        productId: product.id,
        productName: product.nameVi,
        sku: product.sku,
        price: unitPrice,
        quantity: item.quantity,
        imageUrl: images[0] ?? null,
      });
    }

    // Validate voucher if provided
    let discountAmount = 0;
    let appliedVoucherId: string | null = null;
    let appliedVoucherCode: string | null = null;

    if (data.voucherCode && data.voucherCode.trim().length > 0) {
      const code = data.voucherCode.trim().toUpperCase();
      const voucher = await prisma.voucher.findUnique({ where: { code } });
      if (!voucher || !voucher.isActive) {
        return NextResponse.json({ error: "Voucher is invalid or inactive" }, { status: 400 });
      }
      if (voucher.expiresAt && voucher.expiresAt.getTime() < Date.now()) {
        return NextResponse.json({ error: "Voucher has expired" }, { status: 400 });
      }
      if (voucher.usedCount >= voucher.usageLimit) {
        return NextResponse.json({ error: "Voucher usage limit reached" }, { status: 400 });
      }
      if (subtotal < voucher.minOrderValue) {
        return NextResponse.json(
          { error: `Voucher requires minimum order of ${voucher.minOrderValue}` },
          { status: 400 }
        );
      }

      if (voucher.type === "PERCENT") {
        discountAmount = Math.round((subtotal * voucher.value) / 100);
        if (voucher.maxDiscount && discountAmount > voucher.maxDiscount) {
          discountAmount = voucher.maxDiscount;
        }
      } else {
        discountAmount = voucher.value;
      }
      discountAmount = Math.min(discountAmount, subtotal);
      appliedVoucherId = voucher.id;
      appliedVoucherCode = voucher.code;
    }

    const shippingQuote = await calculateSingleShippingFee(
      data.shippingProvider as ShippingProvider,
      {
        province: data.shippingAddress.province,
        district: data.shippingAddress.district,
        ward: data.shippingAddress.ward,
        weightGrams: totalWeightGrams,
        subtotal: Math.max(0, subtotal - discountAmount),
      }
    );

    const shippingFee = shippingQuote.fee;
    const total = Math.max(0, subtotal - discountAmount + shippingFee);
    const orderCode = generateOrderCode();

    const paymentInit = await initiatePayment({
      orderId: orderCode,
      orderCode,
      amount: total,
      provider: data.paymentMethod as PaymentProvider,
      customerEmail: user.email,
      description: `HTECHGEAR ${orderCode}`,
    });

    const createdOrder = await prisma.$transaction(async (tx) => {
      // Atomic stock check & decrement
      for (const item of preparedItems) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });
        if (updated.count === 0) {
          throw new Error(`INSUFFICIENT_STOCK:${item.productName}`);
        }
      }

      if (appliedVoucherId) {
        await tx.voucher.update({
          where: { id: appliedVoucherId },
          data: { usedCount: { increment: 1 } },
        });
      }

      const order = await tx.order.create({
        data: {
          orderCode,
          userId: user.id,
          status: "PENDING",
          subtotal,
          discountAmount,
          shippingFee,
          total,
          voucherCode: appliedVoucherCode,
          paymentMethod: data.paymentMethod,
          paymentStatus: paymentInit.status,
          shippingProvider: data.shippingProvider,
          shippingStatus: "PENDING",
          shippingAddressJson: JSON.stringify(data.shippingAddress),
          note: data.note || null,
          isDemo: Boolean(user.isDemo),
          items: {
            create: preparedItems,
          },
          paymentTransactions: {
            create: {
              provider: paymentInit.provider,
              mode: paymentInit.mode,
              amount: total,
              status: paymentInit.status,
              transactionRef: paymentInit.transactionRef,
              rawPayloadJson: JSON.stringify(paymentInit.rawPayload),
            },
          },
        },
        include: {
          items: true,
          paymentTransactions: true,
        },
      });

      return order;
    });

    await sendOrderConfirmationEmail({
      to: user.email,
      customerName: user.fullName,
      orderCode: createdOrder.orderCode,
      total: createdOrder.total,
      paymentMethod: createdOrder.paymentMethod,
    });

    await logAudit({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "ORDER_CREATED",
      entityType: "Order",
      entityId: createdOrder.id,
      details: {
        orderCode: createdOrder.orderCode,
        total: createdOrder.total,
        paymentMethod: createdOrder.paymentMethod,
        paymentMode: paymentInit.mode,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json(
      {
        order: {
          ...createdOrder,
          shippingAddress: data.shippingAddress,
        },
        payment: paymentInit,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: `Insufficient stock for ${error.message.replace("INSUFFICIENT_STOCK:", "")}` },
        { status: 400 }
      );
    }
    return handleApiError(error, "POST /api/orders");
  }
}
