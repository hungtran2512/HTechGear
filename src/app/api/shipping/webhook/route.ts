import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { mapCarrierStatusToOrderStatus } from "@/lib/shipping";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const webhookSchema = z.object({
  provider: z.enum(["GHN", "GHTK", "VIETTEL_POST"]),
  trackingCode: z.string().trim().min(3),
  status: z.string().trim().min(2),
  rawPayload: z.record(z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.SHIPPING_WEBHOOK_SECRET;
    if (webhookSecret) {
      const provided = req.headers.get("x-webhook-secret");
      if (provided !== webhookSecret) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
      }
    }

    const body = await req.json();
    const data = webhookSchema.parse(body);

    const shipment = await prisma.shipment.findUnique({
      where: { trackingCode: data.trackingCode },
      include: { order: true },
    });

    if (!shipment) {
      return NextResponse.json({ error: "Shipment not found" }, { status: 404 });
    }

    const mapped = mapCarrierStatusToOrderStatus(data.status);

    await prisma.$transaction([
      prisma.shipment.update({
        where: { id: shipment.id },
        data: {
          status: mapped.shippingStatus,
          rawPayloadJson: JSON.stringify(data.rawPayload ?? data),
        },
      }),
      prisma.order.update({
        where: { id: shipment.orderId },
        data: {
          shippingStatus: mapped.shippingStatus,
          ...(mapped.orderStatus ? { status: mapped.orderStatus } : {}),
        },
      }),
    ]);

    await logAudit({
      actorEmail: `webhook@${data.provider.toLowerCase()}`,
      actorRole: "SYSTEM",
      action: "SHIPPING_WEBHOOK_SYNC",
      entityType: "Shipment",
      entityId: shipment.id,
      details: {
        trackingCode: data.trackingCode,
        status: mapped.shippingStatus,
        orderStatus: mapped.orderStatus ?? shipment.order.status,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      trackingCode: data.trackingCode,
      shippingStatus: mapped.shippingStatus,
      orderStatus: mapped.orderStatus ?? shipment.order.status,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/shipping/webhook");
  }
}
