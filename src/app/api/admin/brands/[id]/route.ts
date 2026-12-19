import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateBrandSchema = z.object({
  slug: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).max(120).optional(),
  logoUrl: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const data = updateBrandSchema.parse(body);

    const brand = await prisma.brand.update({
      where: { id },
      data: {
        ...data,
        ...(data.slug ? { slug: slugify(data.slug) } : {}),
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BRAND_UPDATED",
      entityType: "Brand",
      entityId: brand.id,
      details: { slug: brand.slug, name: brand.name },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ brand });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/brands/[id]");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;

    const deleted = await prisma.brand.delete({ where: { id } });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BRAND_DELETED",
      entityType: "Brand",
      entityId: deleted.id,
      details: { slug: deleted.slug, name: deleted.name },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/brands/[id]");
  }
}
