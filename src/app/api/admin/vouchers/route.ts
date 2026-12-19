import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const voucherSchema = z.object({
  code: z.string().trim().min(2).max(40),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().int().positive(),
  minOrderValue: z.number().int().min(0).optional().default(0),
  maxDiscount: z.number().int().positive().optional().nullable(),
  usageLimit: z.number().int().positive().optional().default(100),
  expiresAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  isDemo: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    await requireAdmin();
    const vouchers = await prisma.voucher.findMany({
      orderBy: [{ isActive: "desc" }, { code: "asc" }],
    });
    return NextResponse.json({ vouchers });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/vouchers");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = voucherSchema.parse(body);

    const voucher = await prisma.voucher.create({
      data: {
        code: data.code.toUpperCase(),
        type: data.type,
        value: data.value,
        minOrderValue: data.minOrderValue,
        maxDiscount: data.maxDiscount ?? null,
        usageLimit: data.usageLimit,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        isActive: data.isActive,
        isDemo: data.isDemo,
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_VOUCHER_CREATED",
      entityType: "Voucher",
      entityId: voucher.id,
      details: { code: voucher.code, type: voucher.type, value: voucher.value },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ voucher }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/vouchers");
  }
}
