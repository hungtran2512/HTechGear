import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireStaffOrAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import {
  createShipment,
  getNextSandboxShippingStatus,
  mapCarrierStatusToOrderStatus,
  ShippingProvider,
} from "@/lib/shipping";
import { safeJsonParse } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const patchOrderSchema = z.object({
  action: z.enum(["UPDATE_STATUS", "CREATE_SHIPMENT", "SYNC_TRACKING"]).optional(),
  status: z
    .enum(["PENDING", "CONFIRMED", "PACKING", "SHIPPING", "DELIVERED", "CANCELLED"])
    .optional(),
  paymentStatus: z
    .enum(["UNPAID", "SANDBOX_PENDING", "SANDBOX_PAID", "PAID", "FAILED", "REFUNDED"])
    .optional(),
  shippingProvider: z.enum(["GHN", "GHTK", "VIETTEL_POST"]).optional(),
  shippingStatus: z.string().trim().optional(),
  note: z.string().trim().max(500).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireStaffOrAdmin();
    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where: { OR: [{ id }, { orderCode: id }] },
      include: {
        user: { select: { id: true, email: true, fullName: true, phone: true } },
        items: true,
        paymentTransactions: { orderBy: { createdAt: "desc" } },
        shipments: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      order: {
        ...order,
        shippingAddress: safeJsonParse(order.shippingAddressJson, {}),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/orders/[id]");
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireStaffOrAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const data = patchOrderSchema.parse(body);

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        shipments: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Action: Create GHN / GHTK / Viettel Post waybill
    if (data.action === "CREATE_SHIPMENT") {
      const provider = (data.shippingProvider || order.shippingProvider || "GHN") as ShippingProvider;
      const addr = safeJsonParse<{
        recipientName?: string;
        phone?: string;
        province?: string;
        district?: string;
        ward?: string;
        street?: string;
      }>(order.shippingAddressJson, {});

      const shipmentResult = await createShipment({
        orderCode: order.orderCode,
        provider,
        recipientName: addr.recipientName || "Customer",
        phone: addr.phone || "0900000000",
        province: addr.province || "TP. Hồ Chí Minh",
        district: addr.district || "Quận 1",
        ward: addr.ward || "Phường Bến Nghé",
        street: addr.street || "123 Lê Lợi",
        codAmount:
          order.paymentMethod === "COD" && order.paymentStatus === "UNPAID"
            ? order.total
            : 0,
        subtotal: order.subtotal,
        note: order.note || undefined,
      });

      const [shipment, updatedOrder] = await prisma.$transaction([
        prisma.shipment.create({
          data: {
            orderId: order.id,
            provider: shipmentResult.provider,
            mode: shipmentResult.mode,
            trackingCode: shipmentResult.trackingCode,
            fee: shipmentResult.fee,
            status: shipmentResult.status,
            estimatedDelivery: shipmentResult.estimatedDelivery,
            rawPayloadJson: JSON.stringify(shipmentResult.rawPayload),
          },
        }),
        prisma.order.update({
          where: { id: order.id },
          data: {
            shippingProvider: shipmentResult.provider,
            trackingCode: shipmentResult.trackingCode,
            shippingStatus: shipmentResult.status,
            status: order.status === "PENDING" || order.status === "CONFIRMED" ? "PACKING" : order.status,
          },
          include: {
            items: true,
            shipments: { orderBy: { createdAt: "desc" } },
            paymentTransactions: { orderBy: { createdAt: "desc" } },
          },
        }),
      ]);

      await logAudit({
        actorId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: "ADMIN_SHIPMENT_CREATED",
        entityType: "Shipment",
        entityId: shipment.id,
        details: {
          orderCode: order.orderCode,
          provider: shipment.provider,
          mode: shipment.mode,
          trackingCode: shipment.trackingCode,
        },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({
        order: {
          ...updatedOrder,
          shippingAddress: safeJsonParse(updatedOrder.shippingAddressJson, {}),
        },
        shipment,
      });
    }

    // Action: Sync tracking status (advances sandbox status or applies provided shippingStatus)
    if (data.action === "SYNC_TRACKING") {
      const latestShipment = order.shipments[0];
      if (!latestShipment) {
        return NextResponse.json(
          { error: "No shipment waybill exists for this order yet" },
          { status: 400 }
        );
      }

      const nextStatus =
        data.shippingStatus || getNextSandboxShippingStatus(latestShipment.status);
      const mapped = mapCarrierStatusToOrderStatus(nextStatus);

      const [updatedShipment, updatedOrder] = await prisma.$transaction([
        prisma.shipment.update({
          where: { id: latestShipment.id },
          data: {
            status: mapped.shippingStatus,
            rawPayloadJson: JSON.stringify({
              syncedAt: new Date().toISOString(),
              syncedBy: actor.email,
              status: mapped.shippingStatus,
            }),
          },
        }),
        prisma.order.update({
          where: { id: order.id },
          data: {
            shippingStatus: mapped.shippingStatus,
            ...(mapped.orderStatus ? { status: mapped.orderStatus } : {}),
          },
          include: {
            items: true,
            shipments: { orderBy: { createdAt: "desc" } },
            paymentTransactions: { orderBy: { createdAt: "desc" } },
          },
        }),
      ]);

      await logAudit({
        actorId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: "ADMIN_SHIPMENT_SYNCED",
        entityType: "Shipment",
        entityId: updatedShipment.id,
        details: {
          orderCode: order.orderCode,
          trackingCode: updatedShipment.trackingCode,
          shippingStatus: mapped.shippingStatus,
          orderStatus: updatedOrder.status,
        },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({
        order: {
          ...updatedOrder,
          shippingAddress: safeJsonParse(updatedOrder.shippingAddressJson, {}),
        },
        shipment: updatedShipment,
      });
    }

    // Default: Update order status / paymentStatus / note
    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.paymentStatus ? { paymentStatus: data.paymentStatus } : {}),
        ...(data.shippingStatus ? { shippingStatus: data.shippingStatus } : {}),
        ...(data.note !== undefined ? { note: data.note } : {}),
      },
      include: {
        items: true,
        shipments: { orderBy: { createdAt: "desc" } },
        paymentTransactions: { orderBy: { createdAt: "desc" } },
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_ORDER_UPDATED",
      entityType: "Order",
      entityId: order.id,
      details: {
        orderCode: order.orderCode,
        previousStatus: order.status,
        newStatus: updatedOrder.status,
        paymentStatus: updatedOrder.paymentStatus,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      order: {
        ...updatedOrder,
        shippingAddress: safeJsonParse(updatedOrder.shippingAddressJson, {}),
      },
    });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/orders/[id]");
  }
}
