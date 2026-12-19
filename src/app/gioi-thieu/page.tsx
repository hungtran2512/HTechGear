"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Cpu,
  Truck,
  Headphones,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";

export default function AboutPage() {
  const { locale } = useApp();

  return (
    <StoreShell>
      <section className="bg-[#090D16] text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            HTechGear Vietnam
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
            {locale === "vi"
              ? "Kiến tạo góc máy chuẩn Esports & Studio cho người Việt"
              : "Crafting Pro Esports & Studio Desk Setups in Vietnam"}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {locale === "vi"
              ? "HTechGear là điểm đến tin cậy dành cho game thủ, lập trình viên và nhà sáng tạo nội dung tìm kiếm Gaming Gear chính hãng, hiệu năng cao và dịch vụ hậu mãi minh bạch."
              : "HTechGear is Vietnam's trusted destination for gamers, engineers, and creators seeking authentic high-performance peripherals and transparent after-sales care."}
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              icon: ShieldCheck,
              titleVi: "100% Sản Phẩm Chính Hãng",
              titleEn: "100% Authentic Gear",
              descVi:
                "Mọi sản phẩm tại HTechGear đều có nguồn gốc rõ ràng, tem bảo hành chính hãng 12–24 tháng và chính sách đổi mới 1-1 nhanh chóng.",
              descEn:
                "Every item at HTechGear is officially sourced with 12–24 month manufacturer warranty and fast 1-to-1 replacement.",
            },
            {
              icon: Cpu,
              titleVi: "Tuyển Chọn Theo Hiệu Năng Thực Tế",
              titleEn: "Curated for Real Performance",
              descVi:
                "Từ chuột siêu nhẹ 8000Hz, bàn phím cơ nhôm CNC Gasket Mount đến màn hình 240Hz — mọi sản phẩm đều được kiểm chứng kỹ thuật.",
              descEn:
                "From ultralight 8000Hz mice and CNC gasket-mount keyboards to 240Hz monitors — every product is technically vetted.",
            },
            {
              icon: Truck,
              titleVi: "Giao Hàng Nhanh Toàn Quốc",
              titleEn: "Nationwide Express Delivery",
              descVi:
                "Tích hợp GHN, GHTK và Viettel Post giúp đóng gói chống sốc cẩn thận và theo dõi mã vận đơn trực tuyến minh bạch.",
              descEn:
                "Integrated with GHN, GHTK, and Viettel Post for shock-proof packaging and transparent live shipment tracking.",
            },
            {
              icon: Headphones,
              titleVi: "Tư Vấn Setup Chuyên Sâu",
              titleEn: "Dedicated Setup Consultation",
              descVi:
                "Đội ngũ kỹ thuật HTechGear luôn sẵn sàng hỗ trợ chọn switch, tối ưu âm thanh và đồng bộ góc làm việc của bạn qua kênh hỗ trợ trực tuyến.",
              descEn:
                "Our technical team helps you pick switches, tune studio audio, and build cohesive desk setups via our online support desk.",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <item.icon className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {locale === "vi" ? item.titleVi : item.titleEn}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {locale === "vi" ? item.descVi : item.descEn}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-[#0F172A] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border border-slate-800">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold">
              {locale === "vi"
                ? "Sẵn sàng nâng cấp góc máy của bạn?"
                : "Ready to upgrade your desk setup?"}
            </h2>
            <p className="text-sm text-slate-300">
              {locale === "vi"
                ? "Khám phá hơn 11 danh mục thiết bị chính hãng hoặc gửi câu hỏi cho chúng tôi."
                : "Explore 11+ categories of authentic gear or send us your setup questions."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold"
            >
              {locale === "vi" ? "Xem sản phẩm" : "Browse Products"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/lien-he"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold border border-slate-700"
            >
              {locale === "vi" ? "Liên hệ hỗ trợ" : "Contact Support"}
            </Link>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
