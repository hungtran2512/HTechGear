import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const categorySchema = z.object({
  slug: z.string().trim().optional(),
  nameVi: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionVi: z.string().optional().nullable(),
  descriptionEn: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  sortOrder: z.number().int().optional().default(0),
});

export async function GET() {
  try {
    await requireAdmin();
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { nameVi: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/categories");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = categorySchema.parse(body);

    const slug = data.slug ? slugify(data.slug) : slugify(data.nameEn || data.nameVi);

    const category = await prisma.category.create({
      data: {
        slug,
        nameVi: data.nameVi,
        nameEn: data.nameEn,
        descriptionVi: data.descriptionVi ?? null,
        descriptionEn: data.descriptionEn ?? null,
        icon: data.icon ?? null,
        imageUrl: data.imageUrl ?? null,
        sortOrder: data.sortOrder,
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_CATEGORY_CREATED",
      entityType: "Category",
      entityId: category.id,
      details: { slug: category.slug, nameVi: category.nameVi },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/categories");
  }
}
