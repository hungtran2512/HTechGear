"use client";

import React from "react";
import Link from "next/link";
import { ShoppingCart, Sparkles, Check, AlertTriangle } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { calculateDiscountPercent, formatVND } from "@/lib/format";
import { StoreProduct } from "./types";

interface ProductCardProps {
  product: StoreProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { locale, t, addToCart } = useApp();

  const name = locale === "vi" ? product.nameVi : product.nameEn;
  const effectivePrice = product.salePrice ?? product.price;
  const discount = calculateDiscountPercent(product.price, product.salePrice);
  const imageUrl = product.images?.[0] || "/images/prod-mouse-1.png";
  const inStock = product.stock > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        sku: product.sku,
        nameVi: product.nameVi,
        nameEn: product.nameEn,
        price: product.price,
        salePrice: product.salePrice,
        imageUrl,
        brandName: product.brand?.name,
        stock: product.stock,
        isDemo: product.isDemo,
      },
      1
    );
  };

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/90 overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/8 hover:border-cyan-500/50">
      {/* Image Area */}
      <Link
        href={`/san-pham/${product.slug}`}
        className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden block"
      >
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top-left badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-500 text-white shadow-sm">
              -{discount}%
            </span>
          )}
          {product.isNew && (
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-600 text-white shadow-sm">
              <Sparkles className="w-3 h-3" />
              NEW
            </span>
          )}
        </div>

        {/* Top-right Demo badge */}
        {product.isDemo && (
          <span
            title={
              locale === "vi"
                ? "Dữ liệu sản phẩm mẫu (Demo)"
                : "Demo sample product"
            }
            className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-slate-900/75 text-cyan-300 border border-cyan-400/30 backdrop-blur-sm"
          >
            {t.home.demoBadge}
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 truncate">
            {product.brand?.name || "HTechGear"}
          </span>
          {inStock ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 shrink-0">
              <Check className="w-3 h-3" />
              {t.home.inStock}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-500 shrink-0">
              <AlertTriangle className="w-3 h-3" />
              {t.home.outOfStock}
            </span>
          )}
        </div>

        <Link
          href={`/san-pham/${product.slug}`}
          className="text-sm font-semibold text-slate-900 line-clamp-2 min-h-[2.5rem] hover:text-cyan-600 transition-colors leading-snug"
        >
          {name}
        </Link>

        {/* Price + Quick Add */}
        <div className="mt-auto pt-3 flex items-end justify-between gap-2 border-t border-slate-100">
          <div className="flex flex-col">
            <span className="text-base font-bold text-slate-900 font-display">
              {formatVND(effectivePrice, locale)}
            </span>
            {product.salePrice && product.salePrice < product.price ? (
              <span className="text-xs text-slate-400 line-through">
                {formatVND(product.price, locale)}
              </span>
            ) : (
              <span className="text-xs text-transparent select-none">0</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!inStock}
            aria-label={t.home.addToCart}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              inStock
                ? "bg-slate-900 text-white hover:bg-gradient-to-r hover:from-cyan-500 hover:to-indigo-600 shadow-sm cursor-pointer"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{locale === "vi" ? "Thêm" : "Add"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
