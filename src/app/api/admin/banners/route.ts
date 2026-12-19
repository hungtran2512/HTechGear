import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const bannerSchema = z.object({
  titleVi: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().min(2).max(200),
  subtitleVi: z.string().optional().nullable(),
  subtitleEn: z.string().optional().nullable(),
  ctaTextVi: z.string().optional().nullable(),
  ctaTextEn: z.string().optional().nullable(),
  ctaLink: z.string().trim().optional().default("/products"),
  imageUrl: z.string().trim().min(1),
  position: z.enum(["HERO", "PROMO_1", "PROMO_2"]).optional().default("HERO"),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    await requireAdmin();
    const banners = await prisma.banner.findMany({
      orderBy: [{ position: "asc" }, { sortOrder: "asc" }],
    });
    return NextResponse.json({ banners });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/banners");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = bannerSchema.parse(body);

    const banner = await prisma.banner.create({
      data: {
        titleVi: data.titleVi,
        titleEn: data.titleEn,
        subtitleVi: data.subtitleVi ?? null,
        subtitleEn: data.subtitleEn ?? null,
        ctaTextVi: data.ctaTextVi ?? null,
        ctaTextEn: data.ctaTextEn ?? null,
        ctaLink: data.ctaLink,
        imageUrl: data.imageUrl,
        position: data.position,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BANNER_CREATED",
      entityType: "Banner",
      entityId: banner.id,
      details: { titleVi: banner.titleVi, position: banner.position },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ banner }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/banners");
  }
}
