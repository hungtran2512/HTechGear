import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateBannerSchema = z.object({
  titleVi: z.string().trim().min(2).max(200).optional(),
  titleEn: z.string().trim().min(2).max(200).optional(),
  subtitleVi: z.string().optional().nullable(),
  subtitleEn: z.string().optional().nullable(),
  ctaTextVi: z.string().optional().nullable(),
  ctaTextEn: z.string().optional().nullable(),
  ctaLink: z.string().trim().optional(),
  imageUrl: z.string().trim().min(1).optional(),
  position: z.enum(["HERO", "PROMO_1", "PROMO_2"]).optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const data = updateBannerSchema.parse(body);

    const banner = await prisma.banner.update({
      where: { id },
      data,
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BANNER_UPDATED",
      entityType: "Banner",
      entityId: banner.id,
      details: { titleVi: banner.titleVi },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ banner });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/banners/[id]");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;

    const deleted = await prisma.banner.delete({ where: { id } });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BANNER_DELETED",
      entityType: "Banner",
      entityId: deleted.id,
      details: { titleVi: deleted.titleVi },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/banners/[id]");
  }
}
