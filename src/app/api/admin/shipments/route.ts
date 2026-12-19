import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getShippingProviderMode } from "@/lib/shipping";
import { safeJsonParse } from "@/lib/format";
import { handleApiError, parsePagination } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 25, 100);

    const provider = sp.get("provider")?.trim();
    const status = sp.get("status")?.trim();

    const where: Prisma.ShipmentWhereInput = {};
    if (provider) where.provider = provider;
    if (status) where.status = status;

    const [shipments, total] = await Promise.all([
      prisma.shipment.findMany({
        where,
        include: {
          order: {
            select: {
              id: true,
              orderCode: true,
              status: true,
              total: true,
              isDemo: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.shipment.count({ where }),
    ]);

    return NextResponse.json({
      carriers: [
        { provider: "GHN", mode: getShippingProviderMode("GHN") },
        { provider: "GHTK", mode: getShippingProviderMode("GHTK") },
        { provider: "VIETTEL_POST", mode: getShippingProviderMode("VIETTEL_POST") },
      ],
      shipments: shipments.map((s) => ({
        ...s,
        rawPayload: safeJsonParse(s.rawPayloadJson, {}),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/shipments");
  }
}
