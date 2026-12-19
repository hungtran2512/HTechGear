"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Globe,
  PackageSearch,
  LogOut,
  LayoutGrid,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/providers/AppProviders";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, toggleLocale, t, user, cartCount, logout, categories } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  const catDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setCatOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(e.target as Node)
      ) {
        setCatOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/san-pham?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/san-pham");
    }
    setMobileOpen(false);
  };

  const isAdminOrStaff = user?.role === "ADMIN" || user?.role === "STAFF";

  return (
    <header className="sticky top-0 z-40 bg-[#090D16]/95 backdrop-blur-md border-b border-slate-800/90 text-slate-100">
      {/* Top Promo Utility Strip */}
      <div className="bg-gradient-to-r from-[#090D16] via-[#0F172A] to-[#090D16] border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center gap-2 truncate">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">
              {locale === "vi"
                ? "Miễn phí vận chuyển toàn quốc cho đơn từ 2.000.000₫ • Bảo hành chính hãng 12–24 tháng"
                : "Free nationwide shipping on orders over 2,000,000 VND • Official 12–24 month warranty"}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <Link
              href="/tra-cuu-don-hang"
              className="hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              {t.nav.orderTracking}
            </Link>
            <Link
              href="/gioi-thieu"
              className="hover:text-cyan-400 transition-colors"
            >
              {locale === "vi" ? "Giới thiệu" : "About"}
            </Link>
            <Link
              href="/lien-he"
              className="hover:text-cyan-400 transition-colors"
            >
              {locale === "vi" ? "Liên hệ" : "Contact"}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-6">
        {/* Left: Mobile Menu + Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="shrink-0" aria-label="HTechGear Home">
            <BrandLogo variant="dark" size="sm" />
          </Link>
        </div>

        {/* Center: Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-xl relative"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="w-full h-10 pl-4 pr-11 rounded-xl bg-[#0F172A] border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Language Toggle */}
          <button
            type="button"
            onClick={toggleLocale}
            title={locale === "vi" ? "Switch to English" : "Chuyển sang Tiếng Việt"}
            className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/90 border border-slate-700/80 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>{locale === "vi" ? "VI" : "EN"}</span>
          </button>

          {/* Admin Portal link if Admin/Staff */}
          {isAdminOrStaff && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-xs font-semibold text-indigo-300 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.nav.admin}</span>
            </Link>
          )}

          {/* Account */}
          {user ? (
            <Link
              href="/tai-khoan"
              className="inline-flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-lg bg-slate-800/80 hover:bg-slate-700/90 border border-slate-700/80 text-xs font-medium text-slate-100 transition-colors max-w-[140px]"
            >
              <User className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="hidden sm:inline truncate">
                {user.fullName.split(" ").slice(-1)[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/tai-khoan/dang-nhap"
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-slate-800/80 hover:bg-slate-700/90 border border-slate-700/80 text-xs font-semibold text-slate-100 transition-colors"
            >
              <User className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">{t.nav.login}</span>
            </Link>
          )}

          {/* Cart */}
          <Link
            href="/gio-hang"
            className="relative inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-xs font-semibold text-white shadow-md shadow-cyan-500/15 transition-all"
            aria-label={t.nav.cart}
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#090D16]/80 text-cyan-300 text-[11px] font-bold">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Desktop Navigation Bar */}
      <nav className="hidden lg:block bg-[#0F172A]/85 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center gap-6 text-sm font-medium">
          {/* Categories Mega Dropdown */}
          <div className="relative" ref={catDropdownRef}>
            <button
              type="button"
              onClick={() => setCatOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-cyan-300 font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t.nav.categories}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  catOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {catOpen && (
              <div className="absolute left-0 top-full mt-2 w-[540px] rounded-2xl bg-[#0F172A] border border-slate-700/90 shadow-2xl shadow-black/50 p-4 grid grid-cols-2 gap-1.5 z-50">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/san-pham?category=${cat.slug}`}
                    onClick={() => setCatOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-slate-800 hover:text-cyan-400 transition-colors"
                  >
                    <span>{locale === "vi" ? cat.nameVi : cat.nameEn}</span>
                    <span className="text-xs text-slate-500">→</span>
                  </Link>
                ))}
                <Link
                  href="/san-pham"
                  onClick={() => setCatOpen(false)}
                  className="col-span-2 mt-1 pt-2 border-t border-slate-800 text-center text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  {t.home.viewAll} →
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/"
            className={`transition-colors ${
              pathname === "/"
                ? "text-cyan-400 font-semibold"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {t.nav.home}
          </Link>
          <Link
            href="/san-pham"
            className={`transition-colors ${
              pathname.startsWith("/san-pham")
                ? "text-cyan-400 font-semibold"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {t.nav.products}
          </Link>
          <Link
            href="/san-pham?promo=true"
            className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
          >
            {t.nav.promotions}
          </Link>
          <Link
            href="/blog"
            className={`transition-colors ${
              pathname.startsWith("/blog")
                ? "text-cyan-400 font-semibold"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {t.nav.blog}
          </Link>
          <Link
            href="/tra-cuu-don-hang"
            className={`transition-colors ${
              pathname.startsWith("/tra-cuu-don-hang")
                ? "text-cyan-400 font-semibold"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {t.nav.orderTracking}
          </Link>
          <Link
            href="/chinh-sach/bao-hanh"
            className={`transition-colors ${
              pathname.startsWith("/chinh-sach")
                ? "text-cyan-400 font-semibold"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {t.nav.policies}
          </Link>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[84vw] max-w-sm bg-[#090D16] border-r border-slate-800 h-full overflow-y-auto p-5 flex flex-col gap-5 z-10">
            <div className="flex items-center justify-between">
              <BrandLogo variant="dark" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-cyan-500 text-white flex items-center justify-center"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Primary Nav */}
            <div className="flex flex-col gap-1">
              <Link
                href="/"
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.home}
              </Link>
              <Link
                href="/san-pham"
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.products}
              </Link>
              <Link
                href="/san-pham?promo=true"
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-emerald-400 hover:bg-slate-800"
              >
                {t.nav.promotions}
              </Link>
              <Link
                href="/blog"
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.blog}
              </Link>
              <Link
                href="/tra-cuu-don-hang"
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.orderTracking}
              </Link>
              <Link
                href="/gioi-thieu"
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {locale === "vi" ? "Giới thiệu" : "About HTechGear"}
              </Link>
              <Link
                href="/lien-he"
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {locale === "vi" ? "Liên hệ" : "Contact"}
              </Link>
              {isAdminOrStaff && (
                <Link
                  href="/admin"
                  className="px-3 py-2.5 rounded-xl text-sm font-semibold text-indigo-300 bg-indigo-600/15 hover:bg-indigo-600/25"
                >
                  {t.nav.admin}
                </Link>
              )}
            </div>

            {/* Categories */}
            <div className="border-t border-slate-800 pt-4">
              <p className="px-3 mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.nav.categories}
              </p>
              <div className="grid grid-cols-2 gap-1">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/san-pham?category=${cat.slug}`}
                    className="px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 hover:text-cyan-400"
                  >
                    {locale === "vi" ? cat.nameVi : cat.nameEn}
                  </Link>
                ))}
              </div>
            </div>

            {/* Account Footer */}
            <div className="mt-auto pt-4 border-t border-slate-800 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    href="/tai-khoan"
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-800 text-center text-sm font-semibold text-white"
                  >
                    {user.fullName}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      void logout();
                      setMobileOpen(false);
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white inline-flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t.nav.logout}
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/tai-khoan/dang-nhap"
                    className="py-2.5 rounded-xl bg-slate-800 text-center text-sm font-semibold text-white"
                  >
                    {t.nav.login}
                  </Link>
                  <Link
                    href="/tai-khoan/dang-ky"
                    className="py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-center text-sm font-semibold text-white"
                  >
                    {t.nav.register}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
