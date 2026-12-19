"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageSquareText, ShieldCheck, Truck, CreditCard } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/providers/AppProviders";

export function Footer() {
  const { locale, t } = useApp();

  const categoryLinks = [
    { slug: "mouse", vi: "Chuột Gaming & Pro", en: "Gaming & Pro Mice" },
    { slug: "keyboard", vi: "Bàn phím cơ", en: "Mechanical Keyboards" },
    { slug: "headset", vi: "Tai nghe Esports", en: "Esports Headsets" },
    { slug: "monitor", vi: "Màn hình tần số quét cao", en: "High-Refresh Monitors" },
    { slug: "microphone", vi: "Micro thu âm & Stream", en: "Streaming Microphones" },
    { slug: "usb-hub", vi: "Hub & Phụ kiện Setup", en: "USB Hubs & Setup Gear" },
  ];

  const policyLinks = [
    { slug: "bao-hanh", vi: "Chính sách bảo hành", en: "Warranty Policy" },
    { slug: "doi-tra", vi: "Chính sách đổi trả", en: "Return & Refund Policy" },
    { slug: "van-chuyen", vi: "Chính sách vận chuyển", en: "Shipping Policy" },
    { slug: "thanh-toan", vi: "Chính sách thanh toán", en: "Payment Policy" },
    { slug: "bao-mat", vi: "Chính sách bảo mật", en: "Privacy Policy" },
    { slug: "dieu-khoan", vi: "Điều khoản sử dụng", en: "Terms of Service" },
  ];

  return (
    <footer className="bg-[#090D16] text-slate-300 border-t border-slate-800/90 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo variant="dark" size="md" />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t.brand.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-cyan-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                {locale === "vi" ? "Chính hãng 100%" : "100% Authentic"}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-emerald-300">
                <Truck className="w-3.5 h-3.5" />
                GHN • GHTK • VTP
              </span>
            </div>
          </div>

          {/* Product Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4 font-display">
              {t.nav.categories}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categoryLinks.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/san-pham?category=${cat.slug}`}
                    className="text-slate-400 hover:text-cyan-400 transition-colors"
                  >
                    {locale === "vi" ? cat.vi : cat.en}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/san-pham"
                  className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
                >
                  {t.home.viewAll} →
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies (All 6) */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4 font-display">
              {t.nav.policies}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {policyLinks.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/chinh-sach/${p.slug}`}
                    className="text-slate-400 hover:text-cyan-400 transition-colors"
                  >
                    {locale === "vi" ? p.vi : p.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact CTA (No public street address or phone number) */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4 font-display">
              {locale === "vi" ? "Hỗ trợ khách hàng" : "Customer Support"}
            </h3>
            <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <MessageSquareText className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">
                  {locale === "vi"
                    ? "Cần tư vấn chọn gear, kiểm tra bảo hành hoặc hỗ trợ đơn hàng? Gửi yêu cầu trực tuyến cho đội ngũ kỹ thuật HTechGear."
                    : "Need gear advice, warranty assistance, or order support? Reach our HTechGear technical team online."}
                </p>
              </div>
              <Link
                href="/lien-he"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity"
              >
                <span>
                  {locale === "vi" ? "Gửi yêu cầu hỗ trợ" : "Contact Support"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <div className="pt-2 border-t border-slate-800 flex flex-col gap-1.5 text-xs text-slate-400">
                <Link href="/tra-cuu-don-hang" className="hover:text-cyan-400">
                  → {t.nav.orderTracking}
                </Link>
                <Link href="/gioi-thieu" className="hover:text-cyan-400">
                  → {locale === "vi" ? "Về HTechGear" : "About HTechGear"}
                </Link>
                <Link href="/blog" className="hover:text-cyan-400">
                  → {t.nav.blog}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} HTechGear.{" "}
            {locale === "vi"
              ? "Bảo lưu mọi quyền. Nền tảng thương mại điện tử Gaming Gear & Công nghệ."
              : "All rights reserved. Pro Gaming Gear & Tech Commerce Platform."}
          </p>
          <div className="flex items-center gap-3 text-slate-400">
            <CreditCard className="w-4 h-4 text-cyan-400" />
            <span>COD • VietQR • MoMo • VNPay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
