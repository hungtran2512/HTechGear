import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { safeJsonParse } from "@/lib/format";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderCode: id }],
      },
      include: {
        items: true,
        paymentTransactions: { orderBy: { createdAt: "desc" } },
        shipments: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const isPrivileged = user.role === "ADMIN" || user.role === "STAFF";
    if (!isPrivileged && order.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({
      order: {
        ...order,
        shippingAddress: safeJsonParse(order.shippingAddressJson, {}),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/orders/[id]");
  }
}
