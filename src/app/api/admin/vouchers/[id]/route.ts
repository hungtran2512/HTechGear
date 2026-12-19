import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateVoucherSchema = z.object({
  code: z.string().trim().min(2).max(40).optional(),
  type: z.enum(["PERCENT", "FIXED"]).optional(),
  value: z.number().int().positive().optional(),
  minOrderValue: z.number().int().min(0).optional(),
  maxDiscount: z.number().int().positive().optional().nullable(),
  usageLimit: z.number().int().positive().optional(),
  expiresAt: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  isDemo: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const data = updateVoucherSchema.parse(body);

    const voucher = await prisma.voucher.update({
      where: { id },
      data: {
        ...data,
        ...(data.code ? { code: data.code.toUpperCase() } : {}),
        ...(data.expiresAt !== undefined
          ? { expiresAt: data.expiresAt ? new Date(data.expiresAt) : null }
          : {}),
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_VOUCHER_UPDATED",
      entityType: "Voucher",
      entityId: voucher.id,
      details: { code: voucher.code },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ voucher });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/vouchers/[id]");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;

    const deleted = await prisma.voucher.delete({ where: { id } });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_VOUCHER_DELETED",
      entityType: "Voucher",
      entityId: deleted.id,
      details: { code: deleted.code },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/vouchers/[id]");
  }
}
