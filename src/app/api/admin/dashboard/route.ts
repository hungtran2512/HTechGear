import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireStaffOrAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireStaffOrAdmin();
    const daysParam = Number.parseInt(req.nextUrl.searchParams.get("days") || "14", 10);
    const days = Number.isFinite(daysParam) ? Math.min(90, Math.max(7, daysParam)) : 14;

    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - days);
    sinceDate.setHours(0, 0, 0, 0);

    const [
      allOrders,
      totalCustomers,
      demoCustomers,
      totalProducts,
      lowStockProducts,
      topItemsRaw,
      recentOrders,
    ] = await Promise.all([
      prisma.order.findMany({
        select: {
          id: true,
          orderCode: true,
          status: true,
          paymentStatus: true,
          total: true,
          isDemo: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where: { role: "CUSTOMER", isDemo: false } }),
      prisma.user.count({ where: { role: "CUSTOMER", isDemo: true } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true, stock: { lte: 5 } } }),
      prisma.orderItem.groupBy({
        by: ["productId", "productName", "sku"],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 6,
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { fullName: true, email: true } },
          _count: { select: { items: true } },
        },
      }),
    ]);

    const realOrders = allOrders.filter((o) => !o.isDemo);
    const demoOrders = allOrders.filter((o) => o.isDemo);

    const calcRevenue = (list: typeof allOrders) =>
      list
        .filter((o) => o.status !== "CANCELLED")
        .reduce((sum, o) => sum + o.total, 0);

    const realRevenue = calcRevenue(realOrders);
    const demoRevenue = calcRevenue(demoOrders);

    // Order status breakdown
    const statusBreakdown: Record<string, number> = {};
    for (const o of allOrders) {
      statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
    }

    // Daily revenue series separating Real vs Demo
    const dailyMap = new Map<
      string,
      { date: string; realRevenue: number; demoRevenue: number; realOrders: number; demoOrders: number }
    >();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, {
        date: key,
        realRevenue: 0,
        demoRevenue: 0,
        realOrders: 0,
        demoOrders: 0,
      });
    }

    for (const o of allOrders) {
      if (o.status === "CANCELLED") continue;
      const key = o.createdAt.toISOString().slice(0, 10);
      const bucket = dailyMap.get(key);
      if (bucket) {
        if (o.isDemo) {
          bucket.demoRevenue += o.total;
          bucket.demoOrders += 1;
        } else {
          bucket.realRevenue += o.total;
          bucket.realOrders += 1;
        }
      }
    }

    return NextResponse.json({
      summary: {
        realRevenue,
        demoRevenue,
        totalRevenue: realRevenue + demoRevenue,
        realOrderCount: realOrders.length,
        demoOrderCount: demoOrders.length,
        totalOrderCount: allOrders.length,
        realCustomerCount: totalCustomers,
        demoCustomerCount: demoCustomers,
        totalCustomerCount: totalCustomers + demoCustomers,
        totalProducts,
        lowStockProducts,
      },
      statusBreakdown,
      dailyRevenue: Array.from(dailyMap.values()),
      topProducts: topItemsRaw.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        sku: item.sku,
        unitsSold: item._sum.quantity ?? 0,
      })),
      recentOrders,
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/dashboard");
  }
}
