"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  CreditCard,
  Headphones,
  Sparkles,
  Flame,
  Clock,
  BookOpen,
  Mouse,
  Keyboard,
  Mic,
  Video,
  Speaker,
  Monitor,
  Layers,
  Usb,
  Gamepad2,
  Square,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "./StoreShell";
import { ProductCard } from "./ProductCard";
import {
  StoreBanner,
  StoreBlogPost,
  StoreCategory,
  StoreProduct,
} from "./types";
import { formatDate } from "@/lib/format";

interface HomeViewProps {
  banners: StoreBanner[];
  categories: StoreCategory[];
  featuredProducts: StoreProduct[];
  newProducts: StoreProduct[];
  promoProducts: StoreProduct[];
  blogPosts: StoreBlogPost[];
}

function CategoryIcon({ slug }: { slug: string }) {
  const cls = "w-5 h-5 text-cyan-500 group-hover:text-indigo-600 transition-colors";
  switch (slug) {
    case "mouse":
      return <Mouse className={cls} />;
    case "keyboard":
      return <Keyboard className={cls} />;
    case "headset":
      return <Headphones className={cls} />;
    case "mousepad":
      return <Square className={cls} />;
    case "microphone":
      return <Mic className={cls} />;
    case "webcam":
      return <Video className={cls} />;
    case "speaker":
      return <Speaker className={cls} />;
    case "monitor":
      return <Monitor className={cls} />;
    case "stand-mount":
      return <Layers className={cls} />;
    case "usb-hub":
      return <Usb className={cls} />;
    case "gamepad":
      return <Gamepad2 className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export function HomeView({
  banners,
  categories,
  featuredProducts,
  newProducts,
  promoProducts,
  blogPosts,
}: HomeViewProps) {
  const { locale, t } = useApp();

  const heroBanners = banners.filter((b) => b.position === "HERO");
  const slides: StoreBanner[] =
    heroBanners.length > 0
      ? heroBanners
      : [
          {
            id: "default-hero",
            titleVi: "Nâng Tầm Góc Máy Chuẩn Esports",
            titleEn: "Elevate Your Pro Esports Setup",
            subtitleVi:
              "Khám phá bộ sưu tập chuột siêu nhẹ 8000Hz, bàn phím cơ nhôm CNC và tai nghe không dây chính hãng tại HTechGear.",
            subtitleEn:
              "Explore ultralight 8000Hz mice, CNC aluminum custom keyboards, and pro wireless headsets at HTechGear.",
            ctaTextVi: "Khám phá ngay",
            ctaTextEn: "Shop Collection",
            ctaLink: "/san-pham",
            imageUrl: "/images/hero-main.png",
            position: "HERO",
            sortOrder: 0,
          },
        ];

  const [slideIdx, setSlideIdx] = useState(0);
  const currentSlide = slides[slideIdx % slides.length];

  const promo1 = banners.find((b) => b.position === "PROMO_1") ?? {
    id: "promo-kb",
    titleVi: "Bàn Phím Cơ Custom",
    titleEn: "Custom Mechanical Keyboards",
    subtitleVi: "Gasket mount, Hot-swap, khung nhôm CNC cao cấp.",
    subtitleEn: "Gasket mount, hot-swap switches, CNC aluminum chassis.",
    ctaTextVi: "Xem bàn phím",
    ctaTextEn: "Explore Keyboards",
    ctaLink: "/san-pham?category=keyboard",
    imageUrl: "/images/promo-keyboard.png",
    position: "PROMO_1",
    sortOrder: 1,
  };

  const promo2 = banners.find((b) => b.position === "PROMO_2") ?? {
    id: "promo-audio",
    titleVi: "Âm Thanh Gaming & Studio",
    titleEn: "Pro Gaming & Studio Audio",
    subtitleVi: "Định vị âm thanh chuẩn xác, kết nối 2.4GHz không độ trễ.",
    subtitleEn: "Pinpoint spatial audio with ultra-low latency 2.4GHz wireless.",
    ctaTextVi: "Xem tai nghe",
    ctaTextEn: "Explore Audio",
    ctaLink: "/san-pham?category=headset",
    imageUrl: "/images/promo-audio.png",
    position: "PROMO_2",
    sortOrder: 2,
  };

  const normalizeBannerLink = (link: string) => {
    if (!link) return "/san-pham";
    if (link.startsWith("/products")) {
      return link.replace("/products", "/san-pham");
    }
    return link;
  };

  return (
    <StoreShell>
      {/* HERO SHOWCASE */}
      <section className="relative bg-[#090D16] text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(6,182,212,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(79,70,229,0.22),_transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {locale === "vi"
                    ? "HTechGear Flagship • Gaming Gear Chính Hãng"
                    : "HTechGear Flagship • Authentic Pro Gear"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-white">
                {locale === "vi" ? currentSlide.titleVi : currentSlide.titleEn}
              </h1>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                {locale === "vi"
                  ? currentSlide.subtitleVi
                  : currentSlide.subtitleEn}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={normalizeBannerLink(currentSlide.ctaLink)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold shadow-lg shadow-cyan-500/25 hover:opacity-95 transition-all"
                >
                  <span>
                    {(locale === "vi"
                      ? currentSlide.ctaTextVi
                      : currentSlide.ctaTextEn) || t.home.shopNow}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/san-pham?promo=true"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-100 text-sm font-semibold transition-colors"
                >
                  <Flame className="w-4 h-4 text-emerald-400" />
                  <span>{t.home.hotDeals}</span>
                </Link>
              </div>

              {slides.length > 1 && (
                <div className="flex items-center gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === slideIdx
                            ? "w-6 bg-cyan-400"
                            : "w-2 bg-slate-600 hover:bg-slate-500"
                        }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                    className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Hero Image */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-700/70 shadow-2xl shadow-cyan-950/50 bg-[#0F172A] aspect-[16/10]">
                <img
                  src={currentSlide.imageUrl || "/images/hero-main.png"}
                  alt={locale === "vi" ? currentSlide.titleVi : currentSlide.titleEn}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/60 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPS STRIP */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: ShieldCheck,
                title: t.home.whyChooseUs.authentic,
                desc: t.home.whyChooseUs.authenticDesc,
                color: "text-cyan-600 bg-cyan-50",
              },
              {
                icon: Truck,
                title: t.home.whyChooseUs.fastShipping,
                desc: t.home.whyChooseUs.fastShippingDesc,
                color: "text-emerald-600 bg-emerald-50",
              },
              {
                icon: CreditCard,
                title: t.home.whyChooseUs.safePayment,
                desc: t.home.whyChooseUs.safePaymentDesc,
                color: "text-indigo-600 bg-indigo-50",
              },
              {
                icon: Headphones,
                title: t.home.whyChooseUs.support,
                desc: t.home.whyChooseUs.supportDesc,
                color: "text-cyan-600 bg-slate-100",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50/70 border border-slate-100"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 py-10">
        {/* 11-CATEGORY GRID */}
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {t.home.featuredCategories}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {locale === "vi"
                  ? "Đầy đủ thiết bị Gaming Gear & phụ kiện setup chuyên nghiệp"
                  : "Complete lineup of esports peripherals and studio desk gear"}
              </p>
            </div>
            <Link
              href="/san-pham"
              className="text-sm font-semibold text-indigo-600 hover:text-cyan-600 inline-flex items-center gap-1 transition-colors"
            >
              {t.home.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/san-pham?category=${cat.slug}`}
                className="group flex flex-col items-center text-center p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-cyan-500/60 hover:shadow-lg hover:shadow-slate-900/5 hover:-translate-y-0.5 transition-all"
              >
                <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden mb-3 flex items-center justify-center border border-slate-200/70">
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={locale === "vi" ? cat.nameVi : cat.nameEn}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <CategoryIcon slug={cat.slug} />
                  )}
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-cyan-600 transition-colors line-clamp-1">
                  {locale === "vi" ? cat.nameVi : cat.nameEn}
                </span>
                {typeof cat._count?.products === "number" && (
                  <span className="text-[11px] text-slate-400 mt-0.5">
                    {cat._count.products}{" "}
                    {locale === "vi" ? "sản phẩm" : "items"}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* DUAL PROMO BANNERS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[promo1, promo2].map((promo, index) => (
            <Link
              key={promo.id}
              href={normalizeBannerLink(promo.ctaLink)}
              className="group relative rounded-2xl overflow-hidden bg-[#0F172A] border border-slate-800 min-h-[210px] flex items-end p-6 shadow-md"
            >
              <img
                src={
                  promo.imageUrl ||
                  (index === 0
                    ? "/images/promo-keyboard.png"
                    : "/images/promo-audio.png")
                }
                alt={locale === "vi" ? promo.titleVi : promo.titleEn}
                className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 group-hover:opacity-65 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/60 to-transparent" />
              <div className="relative z-10 max-w-md space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  {index === 0
                    ? locale === "vi"
                      ? "Bộ sưu tập nổi bật"
                      : "Featured Series"
                    : locale === "vi"
                    ? "Âm thanh Esports"
                    : "Esports Audio"}
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {locale === "vi" ? promo.titleVi : promo.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 line-clamp-2">
                  {locale === "vi" ? promo.subtitleVi : promo.subtitleEn}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 group-hover:text-cyan-300 pt-1">
                  {(locale === "vi" ? promo.ctaTextVi : promo.ctaTextEn) ||
                    t.home.shopNow}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </section>

        {/* FEATURED PRODUCTS */}
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {t.home.featuredProducts}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {locale === "vi"
                  ? "Lựa chọn hàng đầu của game thủ và nhà sáng tạo nội dung"
                  : "Top picks trusted by competitive gamers and creators"}
              </p>
            </div>
            <Link
              href="/san-pham?featured=true"
              className="text-sm font-semibold text-indigo-600 hover:text-cyan-600 inline-flex items-center gap-1"
            >
              {t.home.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* HOT DEALS / PROMO PRODUCTS */}
        {promoProducts.length > 0 && (
          <section className="rounded-3xl bg-gradient-to-br from-[#090D16] via-[#0F172A] to-[#131C31] p-6 sm:p-8 border border-slate-800 shadow-xl">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold mb-2">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{locale === "vi" ? "Giá tốt mỗi ngày" : "Limited Savings"}</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {t.home.hotDeals}
                </h2>
              </div>
              <Link
                href="/san-pham?promo=true"
                className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
              >
                {t.home.viewAll}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {promoProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* NEW ARRIVALS */}
        {newProducts.length > 0 && (
          <section>
            <div className="flex items-end justify-between mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{locale === "vi" ? "Mới lên kệ" : "Just Dropped"}</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {t.home.newArrivals}
                </h2>
              </div>
              <Link
                href="/san-pham?sort=newest"
                className="text-sm font-semibold text-indigo-600 hover:text-cyan-600 inline-flex items-center gap-1"
              >
                {t.home.viewAll}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* TECH BLOG PREVIEW */}
        {blogPosts.length > 0 && (
          <section>
            <div className="flex items-end justify-between mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-600 mb-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{locale === "vi" ? "Kiến thức & Đánh giá" : "Guides & Reviews"}</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {t.home.techBlog}
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-sm font-semibold text-indigo-600 hover:text-cyan-600 inline-flex items-center gap-1"
              >
                {t.home.viewAll}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogPosts.map((post) => (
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
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#090D16]/80 text-cyan-300 backdrop-blur-sm">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-xs text-slate-400 mb-1.5">
                      {formatDate(post.publishedAt ?? post.createdAt, locale)}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-cyan-600 transition-colors line-clamp-2">
                      {locale === "vi" ? post.titleVi : post.titleEn}
                    </h3>
                    <p className="text-sm text-slate-500 mt-2 line-clamp-2 flex-1">
                      {locale === "vi" ? post.excerptVi : post.excerptEn}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                      {locale === "vi" ? "Đọc tiếp" : "Read more"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </StoreShell>
  );
}
