import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { PaymentProvider, verifyWebhookSignature } from "@/lib/payment";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const paymentWebhookSchema = z.object({
  provider: z.enum(["BANK_QR", "MOMO", "VNPAY", "CARD"]),
  transactionRef: z.string().trim().min(3),
  status: z.enum(["PAID", "FAILED", "REFUNDED"]),
  signature: z.string().optional(),
  payload: z.record(z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = paymentWebhookSchema.parse(body);

    const txRecord = await prisma.paymentTransaction.findUnique({
      where: { transactionRef: data.transactionRef },
      include: { order: true },
    });

    if (!txRecord) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    const headerSig = req.headers.get("x-payment-signature") ?? data.signature;
    const isValidSig = verifyWebhookSignature(
      data.provider as PaymentProvider,
      (data.payload ?? body) as Record<string, unknown>,
      headerSig
    );

    if (txRecord.mode === "LIVE" && !isValidSig) {
      return NextResponse.json(
        { error: "Invalid payment webhook signature" },
        { status: 401 }
      );
    }

    // Never mark a SANDBOX transaction as LIVE PAID
    const resolvedStatus =
      txRecord.mode === "SANDBOX" && data.status === "PAID"
        ? "SANDBOX_PAID"
        : data.status;

    await prisma.$transaction([
      prisma.paymentTransaction.update({
        where: { id: txRecord.id },
        data: {
          status: resolvedStatus,
          rawPayloadJson: JSON.stringify(data.payload ?? body),
        },
      }),
      prisma.order.update({
        where: { id: txRecord.orderId },
        data: {
          paymentStatus: resolvedStatus,
          ...((resolvedStatus === "PAID" || resolvedStatus === "SANDBOX_PAID") &&
          txRecord.order.status === "PENDING"
            ? { status: "CONFIRMED" }
            : {}),
        },
      }),
    ]);

    await logAudit({
      actorEmail: `webhook@${data.provider.toLowerCase()}`,
      actorRole: "SYSTEM",
      action: "PAYMENT_WEBHOOK_RECEIVED",
      entityType: "PaymentTransaction",
      entityId: txRecord.id,
      details: {
        transactionRef: data.transactionRef,
        mode: txRecord.mode,
        status: resolvedStatus,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      transactionRef: data.transactionRef,
      status: resolvedStatus,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/payments/webhook");
  }
}
