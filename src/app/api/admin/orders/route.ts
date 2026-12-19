import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireStaffOrAdmin } from "@/lib/auth";
import { safeJsonParse } from "@/lib/format";
import { handleApiError, parsePagination } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireStaffOrAdmin();
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 20, 100);

    const status = sp.get("status")?.trim();
    const paymentStatus = sp.get("paymentStatus")?.trim();
    const q = sp.get("q")?.trim();
    const demo = sp.get("demo"); // "only" | "exclude" | "all"

    const where: Prisma.OrderWhereInput = {};
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (demo === "only" || demo === "true") where.isDemo = true;
    else if (demo === "exclude" || demo === "false") where.isDemo = false;

    if (q) {
      where.OR = [
        { orderCode: { contains: q } },
        { trackingCode: { contains: q } },
        { shippingAddressJson: { contains: q } },
        { user: { email: { contains: q } } },
        { user: { fullName: { contains: q } } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true } },
          items: true,
          paymentTransactions: { orderBy: { createdAt: "desc" } },
          shipments: { orderBy: { createdAt: "desc" } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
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
    return handleApiError(error, "GET /api/admin/orders");
  }
}
