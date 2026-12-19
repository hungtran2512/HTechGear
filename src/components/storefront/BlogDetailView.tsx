"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "./StoreShell";
import { StoreBlogPost } from "./types";
import { formatDate } from "@/lib/format";

export function BlogDetailView({
  post,
  related,
}: {
  post: StoreBlogPost;
  related: StoreBlogPost[];
}) {
  const { locale } = useApp();
  const title = locale === "vi" ? post.titleVi : post.titleEn;
  const excerpt = locale === "vi" ? post.excerptVi : post.excerptEn;
  const content = locale === "vi" ? post.contentVi : post.contentEn;

  return (
    <StoreShell>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-cyan-600"
        >
          <ArrowLeft className="w-4 h-4" />
          {locale === "vi" ? "Quay lại Tin công nghệ" : "Back to Tech Blog"}
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700 font-bold border border-cyan-200">
              <Tag className="w-3 h-3" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(post.publishedAt ?? post.createdAt, locale)}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
            {title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{excerpt}</p>
        </header>

        {post.coverImage && (
          <div className="rounded-3xl overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-100">
            <img
              src={post.coverImage}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm text-slate-700 text-base leading-8 whitespace-pre-line">
          {content}
        </div>

        {related.length > 0 && (
          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
              {locale === "vi" ? "Bài viết liên quan" : "Related Articles"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/blog/${item.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-cyan-500 transition-colors"
                >
                  <img
                    src={item.coverImage || "/images/blog-2.png"}
                    alt={locale === "vi" ? item.titleVi : item.titleEn}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                      {locale === "vi" ? item.titleVi : item.titleEn}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </StoreShell>
  );
}
