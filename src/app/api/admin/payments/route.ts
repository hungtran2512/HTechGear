import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getPaymentGatewayStatuses } from "@/lib/payment";
import { safeJsonParse } from "@/lib/format";
import { handleApiError, parsePagination } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 25, 100);

    const provider = sp.get("provider")?.trim();
    const mode = sp.get("mode")?.trim();
    const status = sp.get("status")?.trim();

    const where: Prisma.PaymentTransactionWhereInput = {};
    if (provider) where.provider = provider;
    if (mode) where.mode = mode;
    if (status) where.status = status;

    const [transactions, total] = await Promise.all([
      prisma.paymentTransaction.findMany({
        where,
        include: {
          order: {
            select: {
              id: true,
              orderCode: true,
              status: true,
              isDemo: true,
              user: { select: { email: true, fullName: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.paymentTransaction.count({ where }),
    ]);

    return NextResponse.json({
      gateways: getPaymentGatewayStatuses(),
      transactions: transactions.map((t) => ({
        ...t,
        rawPayload: safeJsonParse(t.rawPayloadJson, {}),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/payments");
  }
}
