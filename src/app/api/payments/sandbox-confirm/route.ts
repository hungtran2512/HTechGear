import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const sandboxConfirmSchema = z.object({
  transactionRef: z.string().trim().min(3).optional(),
  orderId: z.string().trim().min(3).optional(),
  outcome: z.enum(["SANDBOX_PAID", "FAILED"]).default("SANDBOX_PAID"),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const data = sandboxConfirmSchema.parse(body);

    if (!data.transactionRef && !data.orderId) {
      return NextResponse.json(
        { error: "Either transactionRef or orderId is required" },
        { status: 400 }
      );
    }

    const txRecord = await prisma.paymentTransaction.findFirst({
      where: data.transactionRef
        ? { transactionRef: data.transactionRef }
        : { orderId: data.orderId },
      include: { order: true },
      orderBy: { createdAt: "desc" },
    });

    if (!txRecord) {
      return NextResponse.json(
        { error: "Payment transaction not found" },
        { status: 404 }
      );
    }

    const isPrivileged = user.role === "ADMIN" || user.role === "STAFF";
    if (!isPrivileged && txRecord.order.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Strictly reject live transactions from sandbox simulator
    if (txRecord.mode !== "SANDBOX") {
      return NextResponse.json(
        {
          error:
            "Cannot use sandbox simulator on a LIVE payment transaction. Live payments must be confirmed by gateway webhook.",
        },
        { status: 400 }
      );
    }

    const newStatus = data.outcome;
    const [updatedTx, updatedOrder] = await prisma.$transaction([
      prisma.paymentTransaction.update({
        where: { id: txRecord.id },
        data: {
          status: newStatus,
          rawPayloadJson: JSON.stringify({
            sandboxConfirmedAt: new Date().toISOString(),
            confirmedBy: user.email,
            outcome: newStatus,
          }),
        },
      }),
      prisma.order.update({
        where: { id: txRecord.orderId },
        data: {
          paymentStatus: newStatus,
          ...(newStatus === "SANDBOX_PAID" && txRecord.order.status === "PENDING"
            ? { status: "CONFIRMED" }
            : {}),
        },
      }),
    ]);

    await logAudit({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "PAYMENT_SANDBOX_CONFIRM",
      entityType: "PaymentTransaction",
      entityId: updatedTx.id,
      details: {
        orderCode: updatedOrder.orderCode,
        provider: updatedTx.provider,
        mode: updatedTx.mode,
        status: newStatus,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      transaction: updatedTx,
      order: {
        id: updatedOrder.id,
        orderCode: updatedOrder.orderCode,
        status: updatedOrder.status,
        paymentStatus: updatedOrder.paymentStatus,
      },
    });
  } catch (error) {
    return handleApiError(error, "POST /api/payments/sandbox-confirm");
  }
}
