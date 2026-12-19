import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateBlogSchema = z.object({
  slug: z.string().trim().min(2).optional(),
  titleVi: z.string().trim().min(2).max(240).optional(),
  titleEn: z.string().trim().min(2).max(240).optional(),
  excerptVi: z.string().optional(),
  excerptEn: z.string().optional(),
  contentVi: z.string().optional(),
  contentEn: z.string().optional(),
  coverImage: z.string().optional().nullable(),
  category: z.string().trim().optional(),
  isPublished: z.boolean().optional(),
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
    const data = updateBlogSchema.parse(body);

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        ...data,
        ...(data.slug ? { slug: slugify(data.slug) } : {}),
        ...(data.isPublished === true ? { publishedAt: new Date() } : {}),
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BLOG_UPDATED",
      entityType: "BlogPost",
      entityId: post.id,
      details: { slug: post.slug },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ post });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/blog/[id]");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;

    const deleted = await prisma.blogPost.delete({ where: { id } });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BLOG_DELETED",
      entityType: "BlogPost",
      entityId: deleted.id,
      details: { slug: deleted.slug },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/blog/[id]");
  }
}
