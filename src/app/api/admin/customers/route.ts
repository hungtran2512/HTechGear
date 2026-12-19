import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireStaffOrAdmin } from "@/lib/auth";
import { handleApiError, parsePagination } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireStaffOrAdmin();
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 20, 100);
    const q = sp.get("q")?.trim();
    const demo = sp.get("demo");

    const where: Prisma.UserWhereInput = {
      role: "CUSTOMER",
    };

    if (demo === "only" || demo === "true") where.isDemo = true;
    else if (demo === "exclude" || demo === "false") where.isDemo = false;

    if (q) {
      where.OR = [
        { email: { contains: q } },
        { fullName: { contains: q } },
        { phone: { contains: q } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          isDemo: true,
          createdAt: true,
          orders: {
            select: {
              id: true,
              total: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({
      customers: customers.map((c) => ({
        id: c.id,
        email: c.email,
        fullName: c.fullName,
        phone: c.phone,
        isDemo: c.isDemo,
        createdAt: c.createdAt,
        orderCount: c.orders.length,
        totalSpent: c.orders
          .filter((o) => o.status !== "CANCELLED")
          .reduce((sum, o) => sum + o.total, 0),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/customers");
  }
}
