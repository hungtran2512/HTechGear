import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const brandSchema = z.object({
  slug: z.string().trim().optional(),
  name: z.string().trim().min(1).max(120),
  logoUrl: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

export async function GET() {
  try {
    await requireAdmin();
    const brands = await prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ brands });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/brands");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = brandSchema.parse(body);

    const brand = await prisma.brand.create({
      data: {
        slug: data.slug ? slugify(data.slug) : slugify(data.name),
        name: data.name,
        logoUrl: data.logoUrl ?? null,
        description: data.description ?? null,
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BRAND_CREATED",
      entityType: "Brand",
      entityId: brand.id,
      details: { slug: brand.slug, name: brand.name },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/brands");
  }
}
