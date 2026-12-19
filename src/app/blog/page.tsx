"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ArrowRight, Search } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";
import { StoreBlogPost } from "@/components/storefront/types";
import { formatDate } from "@/lib/format";

export default function BlogListPage() {
  const { locale, t } = useApp();
  const [posts, setPosts] = useState<StoreBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({ limit: "24" });
    if (q.trim()) params.set("q", q.trim());

    fetch(`/api/blog?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((data) => {
        if (active) setPosts(data.posts || []);
      })
      .catch(() => {
        if (active) setPosts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q]);

  return (
    <StoreShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="rounded-3xl bg-[#0F172A] text-white p-7 sm:p-10 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2">
              <BookOpen className="w-4 h-4" />
              <span>HTechGear Magazine</span>
            </div>
            <h1 className="font-display text-3xl font-bold">{t.home.techBlog}</h1>
            <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
              {locale === "vi"
                ? "Đánh giá chuyên sâu Gaming Gear, hướng dẫn build góc máy tối giản và tin tức công nghệ mới nhất."
                : "In-depth gaming gear reviews, desk setup guides, and the latest esports tech news."}
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                locale === "vi" ? "Tìm bài viết..." : "Search articles..."
              }
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-800/90 border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse space-y-3"
              >
                <div className="aspect-[16/9] bg-slate-200 rounded-xl" />
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500">
            {locale === "vi"
              ? "Chưa có bài viết phù hợp."
              : "No matching articles found."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:shadow-lg hover:border-cyan-500/50 transition-all"
              >
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden relative">
                  <img
                    src={post.coverImage || "/images/blog-1.png"}
                    alt={locale === "vi" ? post.titleVi : post.titleEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#090D16]/80 text-cyan-300">
                    {post.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-xs text-slate-400 mb-1.5">
                    {formatDate(post.publishedAt ?? post.createdAt, locale)}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-cyan-600 transition-colors line-clamp-2">
                    {locale === "vi" ? post.titleVi : post.titleEn}
                  </h2>
                  <p className="text-sm text-slate-500 mt-2 line-clamp-3 flex-1">
                    {locale === "vi" ? post.excerptVi : post.excerptEn}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                    {locale === "vi" ? "Đọc bài viết" : "Read article"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </StoreShell>
  );
}
