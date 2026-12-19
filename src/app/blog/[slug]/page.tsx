import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { BlogDetailView } from "@/components/storefront/BlogDetailView";
import { StoreBlogPost } from "@/components/storefront/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { OR: [{ slug }, { id: slug }], isPublished: true },
  });
  if (!post) return { title: "Bài viết không tồn tại" };
  return {
    title: post.titleVi,
    description: post.excerptVi,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { OR: [{ slug }, { id: slug }], isPublished: true },
  });

  if (!post) {
    notFound();
  }

  const relatedRaw = await prisma.blogPost.findMany({
    where: { isPublished: true, id: { not: post.id } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 3,
  });

  const serialize = (p: typeof post): StoreBlogPost => ({
    ...p,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    createdAt: p.createdAt.toISOString(),
  });

  return (
    <BlogDetailView
      post={serialize(post)}
      related={relatedRaw.map(serialize)}
    />
  );
}
