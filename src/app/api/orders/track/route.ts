import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";
import { handleApiError } from "@/lib/api-helpers";

const trackSchema = z.object({
  orderCode: z.string().trim().min(3, "Order code is required"),
  contact: z.string().trim().min(4, "Phone or email is required"),
});

async function lookupOrder(orderCode: string, contact: string) {
  const order = await prisma.order.findUnique({
    where: { orderCode: orderCode.toUpperCase() },
    include: {
      user: { select: { email: true, phone: true } },
      items: true,
      shipments: { orderBy: { createdAt: "desc" } },
      paymentTransactions: {
        select: {
          provider: true,
          mode: true,
          status: true,
          transactionRef: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!order) return null;

  const addr = safeJsonParse<{ phone?: string; recipientName?: string; province?: string; district?: string }>(
    order.shippingAddressJson,
    {}
  );

  const normalizedContact = contact.trim().toLowerCase();
  const cleanPhone = contact.replace(/\D/g, "");

  const emailMatch = order.user?.email?.toLowerCase() === normalizedContact;
  const userPhoneMatch =
    Boolean(cleanPhone) &&
    Boolean(order.user?.phone) &&
    order.user!.phone!.replace(/\D/g, "") === cleanPhone;
  const addrPhoneMatch =
    Boolean(cleanPhone) &&
    Boolean(addr.phone) &&
    addr.phone!.replace(/\D/g, "") === cleanPhone;

  if (!emailMatch && !userPhoneMatch && !addrPhoneMatch) {
    return null;
  }

  return {
    id: order.id,
    orderCode: order.orderCode,
    status: order.status,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    shippingFee: order.shippingFee,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    shippingProvider: order.shippingProvider,
    trackingCode: order.trackingCode,
    shippingStatus: order.shippingStatus,
    shippingDestination: {
      recipientName: addr.recipientName,
      district: addr.district,
      province: addr.province,
    },
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items,
    shipments: order.shipments,
    paymentTransactions: order.paymentTransactions,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderCode, contact } = trackSchema.parse({
      orderCode: body.orderCode,
      contact: body.contact || body.phone || body.email || "",
    });

    const result = await lookupOrder(orderCode, contact);
    if (!result) {
      return NextResponse.json(
        { error: "Order not found or contact information does not match" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: result });
  } catch (error) {
    return handleApiError(error, "POST /api/orders/track");
  }
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const orderCode = sp.get("orderCode") || "";
    const contact = sp.get("contact") || sp.get("phone") || sp.get("email") || "";
    const parsed = trackSchema.parse({ orderCode, contact });

    const result = await lookupOrder(parsed.orderCode, parsed.contact);
    if (!result) {
      return NextResponse.json(
        { error: "Order not found or contact information does not match" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: result });
  } catch (error) {
    return handleApiError(error, "GET /api/orders/track");
  }
}
