"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  PackageX,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";
import { ProductCard } from "@/components/storefront/ProductCard";
import {
  StoreBrand,
  StoreCategory,
  StoreProduct,
} from "@/components/storefront/types";

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useApp();

  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [brands, setBrands] = useState<StoreBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter state synced with URL
  const qParam = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category") || "";
  const brandParam = searchParams.get("brand") || "";
  const minPriceParam = searchParams.get("minPrice") || "";
  const maxPriceParam = searchParams.get("maxPrice") || "";
  const sortParam = searchParams.get("sort") || "featured";
  const promoParam = searchParams.get("promo") === "true";
  const featuredParam = searchParams.get("featured") === "true";
  const pageParam = Math.max(1, Number(searchParams.get("page") || "1"));

  const [searchInput, setSearchInput] = useState(qParam);
  const [minPriceInput, setMinPriceInput] = useState(minPriceParam);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPriceParam);

  useEffect(() => {
    setSearchInput(qParam);
    setMinPriceInput(minPriceParam);
    setMaxPriceInput(maxPriceParam);
  }, [qParam, minPriceParam, maxPriceParam]);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => (r.ok ? r.json() : { categories: [] })),
      fetch("/api/brands").then((r) => (r.ok ? r.json() : { brands: [] })),
    ])
      .then(([catData, brandData]) => {
        setCategories(catData.categories || []);
        setBrands(brandData.brands || []);
      })
      .catch(() => {});
  }, []);

  const updateParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (!v) next.delete(k);
        else next.set(k, v);
      });
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.push(qs ? `/san-pham?${qs}` : "/san-pham");
    },
    [router, searchParams]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    const apiParams = new URLSearchParams();
    if (qParam) apiParams.set("q", qParam);
    if (categoryParam) apiParams.set("category", categoryParam);
    if (brandParam) apiParams.set("brand", brandParam);
    if (minPriceParam) apiParams.set("minPrice", minPriceParam);
    if (maxPriceParam) apiParams.set("maxPrice", maxPriceParam);
    if (sortParam) apiParams.set("sort", sortParam);
    if (promoParam) apiParams.set("promo", "true");
    if (featuredParam) apiParams.set("featured", "true");
    apiParams.set("page", String(pageParam));
    apiParams.set("limit", "12");

    fetch(`/api/products?${apiParams.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setProducts(data.products || []);
        setTotal(data.pagination?.total ?? 0);
        setTotalPages(data.pagination?.totalPages ?? 1);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    qParam,
    categoryParam,
    brandParam,
    minPriceParam,
    maxPriceParam,
    sortParam,
    promoParam,
    featuredParam,
    pageParam,
  ]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: searchInput.trim() || null });
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: minPriceInput.trim() || null,
      maxPrice: maxPriceInput.trim() || null,
    });
    setMobileFiltersOpen(false);
  };

  const clearAllFilters = () => {
    router.push("/san-pham");
    setMobileFiltersOpen(false);
  };

  const hasActiveFilters = Boolean(
    qParam ||
      categoryParam ||
      brandParam ||
      minPriceParam ||
      maxPriceParam ||
      promoParam ||
      featuredParam
  );

  const FilterPanel = (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          {locale === "vi" ? "Tìm kiếm" : "Search"}
        </label>
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={locale === "vi" ? "Tên sản phẩm, SKU..." : "Product name, SKU..."}
            className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-600 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Quick Toggles */}
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={promoParam}
            onChange={(e) =>
              updateParams({ promo: e.target.checked ? "true" : null })
            }
            className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
          />
          <span>{t.catalog.promoOnly}</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={featuredParam}
            onChange={(e) =>
              updateParams({ featured: e.target.checked ? "true" : null })
            }
            className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
          />
          <span>{t.catalog.sortFeatured}</span>
        </label>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          {t.catalog.filterByCategory}
        </h3>
        <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
              !categoryParam
                ? "bg-slate-900 text-white font-semibold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.common.all}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                updateParams({ category: cat.slug });
                setMobileFiltersOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                categoryParam === cat.slug
                  ? "bg-cyan-50 text-cyan-700 font-semibold border border-cyan-200"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="truncate">
                {locale === "vi" ? cat.nameVi : cat.nameEn}
              </span>
              {typeof cat._count?.products === "number" && (
                <span className="text-xs text-slate-400">
                  {cat._count.products}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          {t.catalog.filterByBrand}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ brand: null })}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              !brandParam
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            }`}
          >
            {t.common.all}
          </button>
          {brands.map((brand) => (
            <button
              key={brand.id}
              type="button"
              onClick={() => {
                updateParams({
                  brand: brandParam === brand.slug ? null : brand.slug,
                });
                setMobileFiltersOpen(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                brandParam === brand.slug
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
              }`}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          {t.catalog.priceRange} (VND)
        </h3>
        <form onSubmit={handlePriceApply} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              step={100000}
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              placeholder={locale === "vi" ? "Từ" : "Min"}
              className="w-full h-9 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-cyan-500"
            />
            <input
              type="number"
              min={0}
              step={100000}
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              placeholder={locale === "vi" ? "Đến" : "Max"}
              className="w-full h-9 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {locale === "vi" ? "Áp dụng khoảng giá" : "Apply Price"}
          </button>
        </form>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t.catalog.clearFilters}
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#0F172A] text-white p-6 sm:p-8 mb-8 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            {categoryParam
              ? (() => {
                  const found = categories.find((c) => c.slug === categoryParam);
                  return found
                    ? locale === "vi"
                      ? found.nameVi
                      : found.nameEn
                    : t.catalog.title;
                })()
              : promoParam
              ? t.home.hotDeals
              : t.catalog.title}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {t.catalog.showingResults}{" "}
            <span className="font-bold text-cyan-400">{total}</span>{" "}
            {t.catalog.productsCount}
            {qParam ? ` • "${qParam}"` : ""}
          </p>
        </div>

        {/* Sort + Mobile Filter Button */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm font-medium text-white cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>{locale === "vi" ? "Bộ lọc" : "Filters"}</span>
          </button>

          <select
            value={sortParam}
            onChange={(e) => updateParams({ sort: e.target.value })}
            aria-label={t.catalog.sortBy}
            className="h-10 px-3.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="featured">{t.catalog.sortFeatured}</option>
            <option value="newest">{t.catalog.sortNewest}</option>
            <option value="price_asc">{t.catalog.sortPriceAsc}</option>
            <option value="price_desc">{t.catalog.sortPriceDesc}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-32 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse space-y-3"
                >
                  <div className="aspect-[4/3] rounded-xl bg-slate-200" />
                  <div className="h-3 w-1/3 bg-slate-200 rounded" />
                  <div className="h-4 w-4/5 bg-slate-200 rounded" />
                  <div className="h-6 w-1/2 bg-slate-200 rounded" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <PackageX className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-base font-semibold text-slate-700">
                {t.catalog.noProducts}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.catalog.clearFilters}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={pageParam <= 1}
                    onClick={() =>
                      updateParams({ page: String(pageParam - 1) }, false)
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:border-cyan-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {t.common.previous}
                  </button>

                  <span className="px-4 py-2 text-sm font-semibold text-slate-700">
                    {pageParam} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={pageParam >= totalPages}
                    onClick={() =>
                      updateParams({ page: String(pageParam + 1) }, false)
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:border-cyan-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {t.common.next}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-[86vw] max-w-sm bg-white h-full overflow-y-auto p-5 z-10 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {locale === "vi" ? "Bộ lọc sản phẩm" : "Product Filters"}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <StoreShell>
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500">
            Loading catalog...
          </div>
        }
      >
        <CatalogContent />
      </Suspense>
    </StoreShell>
  );
}
