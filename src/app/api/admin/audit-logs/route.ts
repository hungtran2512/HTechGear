import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { safeJsonParse } from "@/lib/format";
import { handleApiError, parsePagination } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 30, 100);

    const action = sp.get("action")?.trim();
    const entityType = sp.get("entityType")?.trim();
    const actorEmail = sp.get("actorEmail")?.trim();

    const where: Prisma.AuditLogWhereInput = {};
    if (action) where.action = { contains: action };
    if (entityType) where.entityType = entityType;
    if (actorEmail) where.actorEmail = { contains: actorEmail };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return NextResponse.json({
      logs: logs.map((l) => ({
        ...l,
        details: safeJsonParse(l.detailsJson, {}),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/audit-logs");
  }
}
