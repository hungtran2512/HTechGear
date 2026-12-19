"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, FileText, ArrowRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "./StoreShell";
import { POLICIES, POLICY_NAV } from "./policies-data";

export function PolicyView({ slug }: { slug: string }) {
  const { locale } = useApp();
  const policy = POLICIES[slug] || POLICIES["bao-hanh"];
  const title = locale === "vi" ? policy.titleVi : policy.titleEn;
  const sections = locale === "vi" ? policy.sectionsVi : policy.sectionsEn;

  return (
    <StoreShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm space-y-1">
              <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                {locale === "vi" ? "Chính sách HTechGear" : "HTechGear Policies"}
              </p>
              {POLICY_NAV.map((item) => (
                <Link
                  key={item.slug}
                  href={`/chinh-sach/${item.slug}`}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    slug === item.slug
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span>{locale === "vi" ? item.vi : item.en}</span>
                  <FileText className="w-4 h-4 opacity-60" />
                </Link>
              ))}
            </div>
          </aside>

          {/* Content */}
          <div className="lg:col-span-9 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
              <div className="w-11 h-11 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {title}
              </h1>
            </div>

            <div className="space-y-6">
              {sections.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {sec.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                {locale === "vi"
                  ? "Cần giải đáp thêm về chính sách này?"
                  : "Have questions about this policy?"}
              </p>
              <Link
                href="/lien-he"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-cyan-600"
              >
                {locale === "vi" ? "Liên hệ đội ngũ hỗ trợ" : "Contact Support"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
