import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateCategorySchema = z.object({
  slug: z.string().trim().min(2).optional(),
  nameVi: z.string().trim().min(2).max(120).optional(),
  nameEn: z.string().trim().min(2).max(120).optional(),
  descriptionVi: z.string().optional().nullable(),
  descriptionEn: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const data = updateCategorySchema.parse(body);

    const category = await prisma.category.update({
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
      action: "ADMIN_CATEGORY_UPDATED",
      entityType: "Category",
      entityId: category.id,
      details: { slug: category.slug },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ category });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/categories/[id]");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;

    const deleted = await prisma.category.delete({ where: { id } });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_CATEGORY_DELETED",
      entityType: "Category",
      entityId: deleted.id,
      details: { slug: deleted.slug },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/categories/[id]");
  }
}
