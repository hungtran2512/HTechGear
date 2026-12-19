import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const blogSchema = z.object({
  slug: z.string().trim().optional(),
  titleVi: z.string().trim().min(2).max(240),
  titleEn: z.string().trim().min(2).max(240),
  excerptVi: z.string().trim().default(""),
  excerptEn: z.string().trim().default(""),
  contentVi: z.string().default(""),
  contentEn: z.string().default(""),
  coverImage: z.string().optional().nullable(),
  category: z.string().trim().default("Guide"),
  isPublished: z.boolean().optional().default(true),
  isDemo: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    await requireAdmin();
    const posts = await prisma.blogPost.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ posts });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/blog");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = blogSchema.parse(body);

    const slug = data.slug ? slugify(data.slug) : slugify(data.titleEn || data.titleVi);

    const post = await prisma.blogPost.create({
      data: {
        slug,
        titleVi: data.titleVi,
        titleEn: data.titleEn,
        excerptVi: data.excerptVi,
        excerptEn: data.excerptEn,
        contentVi: data.contentVi,
        contentEn: data.contentEn,
        coverImage: data.coverImage ?? null,
        category: data.category,
        isPublished: data.isPublished,
        isDemo: data.isDemo,
        publishedAt: data.isPublished ? new Date() : null,
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BLOG_CREATED",
      entityType: "BlogPost",
      entityId: post.id,
      details: { slug: post.slug, titleVi: post.titleVi },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/blog");
  }
}
