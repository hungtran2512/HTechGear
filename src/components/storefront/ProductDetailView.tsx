"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Zap,
  ShieldCheck,
  Truck,
  Check,
  AlertTriangle,
  Minus,
  Plus,
  ChevronRight,
  Cpu,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "./StoreShell";
import { ProductCard } from "./ProductCard";
import { StoreProduct } from "./types";
import { calculateDiscountPercent, formatVND } from "@/lib/format";

interface ProductDetailViewProps {
  product: StoreProduct;
  related: StoreProduct[];
}

export function ProductDetailView({ product, related }: ProductDetailViewProps) {
  const router = useRouter();
  const { locale, t, addToCart } = useApp();

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/prod-mouse-1.png"];

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const name = locale === "vi" ? product.nameVi : product.nameEn;
  const description =
    locale === "vi" ? product.descriptionVi : product.descriptionEn;
  const effectivePrice = product.salePrice ?? product.price;
  const discount = calculateDiscountPercent(product.price, product.salePrice);
  const savings =
    product.salePrice && product.salePrice < product.price
      ? product.price - product.salePrice
      : 0;
  const inStock = product.stock > 0;
  const specEntries = Object.entries(product.specs || {});

  const buildCartPayload = () => ({
    productId: product.id,
    slug: product.slug,
    sku: product.sku,
    nameVi: product.nameVi,
    nameEn: product.nameEn,
    price: product.price,
    salePrice: product.salePrice,
    imageUrl: images[0],
    brandName: product.brand?.name,
    stock: product.stock,
    isDemo: product.isDemo,
  });

  const handleAddToCart = () => {
    addToCart(buildCartPayload(), quantity);
  };

  const handleBuyNow = () => {
    addToCart(buildCartPayload(), quantity);
    router.push("/thanh-toan");
  };

  return (
    <StoreShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="hover:text-cyan-600">
            {t.nav.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/san-pham" className="hover:text-cyan-600">
            {t.nav.products}
          </Link>
          {product.category && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link
                href={`/san-pham?category=${product.category.slug}`}
                className="hover:text-cyan-600"
              >
                {locale === "vi"
                  ? product.category.nameVi
                  : product.category.nameEn}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-medium truncate max-w-[260px]">
            {name}
          </span>
        </nav>

        {/* Main Product Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-sm">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square sm:aspect-[4/3] rounded-2xl bg-slate-100 overflow-hidden border border-slate-200/70">
              <img
                src={images[selectedImage] || images[0]}
                alt={name}
                className="w-full h-full object-cover object-center"
              />
              {discount > 0 && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500 text-white shadow">
                  -{discount}%
                </span>
              )}
              {product.isDemo && (
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-slate-900/80 text-cyan-300 border border-cyan-400/30">
                  {t.home.demoBadge}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === selectedImage
                        ? "border-cyan-500 ring-2 ring-cyan-500/20"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {product.brand && (
                <Link
                  href={`/san-pham?brand=${product.brand.slug}`}
                  className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider hover:bg-indigo-100"
                >
                  {product.brand.name}
                </Link>
              )}
              <span className="text-xs text-slate-400 font-mono">
                {t.product.sku}: {product.sku}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              {name}
            </h1>

            {/* Stock Pill */}
            <div className="mt-3 flex items-center gap-3">
              {inStock ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  {t.home.inStock} ({product.stock})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {t.home.outOfStock}
                </span>
              )}
            </div>

            {/* Price Box */}
            <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-3xl font-bold text-slate-900">
                  {formatVND(effectivePrice, locale)}
                </span>
                {product.salePrice && product.salePrice < product.price && (
                  <span className="text-base text-slate-400 line-through">
                    {formatVND(product.price, locale)}
                  </span>
                )}
              </div>
              {savings > 0 && (
                <p className="text-xs font-semibold text-emerald-600 mt-1">
                  {t.product.saveAmount} {formatVND(savings, locale)} (-{discount}%)
                </p>
              )}
            </div>

            {/* Quantity + Actions */}
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-slate-700">
                  {t.product.quantity}:
                </span>
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-l-xl disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!inStock || quantity >= product.stock}
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, q + 1))
                    }
                    className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-r-xl disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {t.product.addToCart}
                </button>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleBuyNow}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Zap className="w-4 h-4" />
                  {t.product.buyNow}
                </button>
              </div>
            </div>

            {/* Guarantees */}
            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-600 shrink-0" />
                <span>{t.product.warranty}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {locale === "vi"
                    ? "Miễn phí giao hàng từ 2.000.000₫"
                    : "Free shipping over 2,000,000 VND"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Description & Specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
              {t.product.description}
            </h2>
            <div className="prose prose-slate max-w-none text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
              {description}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="w-5 h-5 text-cyan-600" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                {t.product.specifications}
              </h2>
            </div>
            {specEntries.length === 0 ? (
              <p className="text-sm text-slate-500">
                {locale === "vi"
                  ? "Đang cập nhật thông số kỹ thuật."
                  : "Technical specifications coming soon."}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                {specEntries.map(([key, val], idx) => (
                  <div
                    key={key}
                    className={`grid grid-cols-12 gap-2 px-4 py-2.5 text-sm ${
                      idx % 2 === 0 ? "bg-slate-50/70" : "bg-white"
                    }`}
                  >
                    <span className="col-span-5 font-semibold text-slate-600">
                      {key}
                    </span>
                    <span className="col-span-7 text-slate-900">{String(val)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
              {t.product.relatedProducts}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StoreShell>
  );
}
