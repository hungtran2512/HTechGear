"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  CreditCard,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Truck,
  Users,
  X,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { useAdmin } from "./AdminContext";
import { PermissionDeniedCard, RoleBadge } from "./AdminUI";

interface NavItem {
  href: string;
  labelVi: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  group: "main" | "catalog" | "ops" | "cms" | "system";
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    labelVi: "Tổng quan",
    labelEn: "Dashboard",
    icon: LayoutDashboard,
    group: "main",
  },
  {
    href: "/admin/orders",
    labelVi: "Đơn hàng",
    labelEn: "Orders",
    icon: ShoppingCart,
    group: "main",
  },
  {
    href: "/admin/customers",
    labelVi: "Khách hàng",
    labelEn: "Customers",
    icon: Users,
    group: "main",
  },
  {
    href: "/admin/products",
    labelVi: "Sản phẩm & Nhập Excel",
    labelEn: "Products & Import",
    icon: Package,
    adminOnly: true,
    group: "catalog",
  },
  {
    href: "/admin/categories",
    labelVi: "Danh mục",
    labelEn: "Categories",
    icon: FolderTree,
    adminOnly: true,
    group: "catalog",
  },
  {
    href: "/admin/brands",
    labelVi: "Thương hiệu",
    labelEn: "Brands",
    icon: Award,
    adminOnly: true,
    group: "catalog",
  },
  {
    href: "/admin/vouchers",
    labelVi: "Mã giảm giá",
    labelEn: "Vouchers",
    icon: Tag,
    adminOnly: true,
    group: "catalog",
  },
  {
    href: "/admin/payments",
    labelVi: "Thanh toán",
    labelEn: "Payments",
    icon: CreditCard,
    adminOnly: true,
    group: "ops",
  },
  {
    href: "/admin/shipments",
    labelVi: "Vận chuyển",
    labelEn: "Shipments",
    icon: Truck,
    adminOnly: true,
    group: "ops",
  },
  {
    href: "/admin/blog",
    labelVi: "Bài viết Blog",
    labelEn: "Tech Blog",
    icon: FileText,
    adminOnly: true,
    group: "cms",
  },
  {
    href: "/admin/banners",
    labelVi: "Banner trang chủ",
    labelEn: "Banners",
    icon: ImageIcon,
    adminOnly: true,
    group: "cms",
  },
  {
    href: "/admin/settings",
    labelVi: "Cài đặt, Users & Logs",
    labelEn: "Settings, Users & Logs",
    icon: Settings,
    adminOnly: true,
    group: "system",
  },
];

const STAFF_ALLOWED_PREFIXES = ["/admin/orders", "/admin/customers"];

function isStaffAllowedPath(pathname: string): boolean {
  if (pathname === "/admin" || pathname === "/admin/") return true;
  return STAFF_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading, locale, setLocale, t, logout } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDemoNotice, setShowDemoNotice] = useState(true);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-slate-200 border-t-cyan-600" />
          <p className="text-sm font-medium text-slate-500">
            {t("Đang kiểm tra phiên đăng nhập...", "Verifying admin session...")}
          </p>
        </div>
      </div>
    );
  }

  // Gate: must be logged in and role must be ADMIN or STAFF
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1120] p-4 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 text-center shadow-2xl">
          <div className="mb-6 flex justify-center">
            <BrandLogo variant="dark" size="md" />
          </div>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-white">
            {!user
              ? t("Yêu cầu đăng nhập Quản trị", "Admin Sign In Required")
              : t("Không có quyền truy cập", "Access Restricted")}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {!user
              ? t(
                  "Vui lòng đăng nhập bằng tài khoản ADMIN hoặc STAFF để truy cập bảng điều khiển HTechGear.",
                  "Please sign in with an ADMIN or STAFF account to access the HTechGear Admin Panel."
                )
              : t(
                  `Tài khoản hiện tại (${user.email}) thuộc nhóm CUSTOMER và không thể truy cập trang quản trị.`,
                  `Your current account (${user.email}) has CUSTOMER role and cannot access the admin dashboard.`
                )}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/tai-khoan/dang-nhap?redirect=/admin"
              className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 hover:opacity-95"
            >
              {t("Đăng nhập tài khoản Quản trị", "Sign In to Admin")}
            </Link>
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              {t("Quay lại cửa hàng", "Back to Storefront")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = user.role === "ADMIN";
  const visibleNav = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const isRouteForbidden = !isAdmin && !isStaffAllowedPath(pathname);

  const groups: Array<{
    key: NavItem["group"];
    labelVi: string;
    labelEn: string;
  }> = [
    { key: "main", labelVi: "Vận hành", labelEn: "Operations" },
    { key: "catalog", labelVi: "Kho & Khuyến mãi", labelEn: "Catalog & Promos" },
    { key: "ops", labelVi: "Giao dịch & Giao vận", labelEn: "Payments & Logistics" },
    { key: "cms", labelVi: "Nội dung CMS", labelEn: "Content CMS" },
    { key: "system", labelVi: "Hệ thống", labelEn: "System" },
  ];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0B1120] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <Link href="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo variant="dark" size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role indicator card */}
      <div className="mx-3 mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
          <RoleBadge role={user.role} />
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1 space-y-5 overflow-y-auto px-3 pb-6">
        {groups.map((grp) => {
          const items = visibleNav.filter((i) => i.group === grp.key);
          if (items.length === 0) return null;
          return (
            <div key={grp.key}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {locale === "vi" ? grp.labelVi : grp.labelEn}
              </p>
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-white border border-cyan-500/30 shadow-xs"
                            : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-cyan-400" : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">
                          {locale === "vi" ? item.labelVi : item.labelEn}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom quick links */}
      <div className="border-t border-slate-800/80 p-3 space-y-1.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 text-cyan-400" />
          {t("Xem cửa hàng (Storefront)", "View Storefront")}
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" />
          {t("Đăng xuất", "Sign Out")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-sm font-semibold text-slate-700 sm:inline">
              HTechGear Admin Console
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Language switcher */}
            <button
              type="button"
              onClick={() => setLocale(locale === "vi" ? "en" : "vi")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              title={t("Chuyển ngôn ngữ", "Switch language")}
            >
              <Globe className="h-3.5 w-3.5 text-cyan-600" />
              {locale.toUpperCase()}
            </button>

            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {t("Cửa hàng", "Storefront")}
            </Link>

            <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-1 md:flex">
              <span className="text-xs font-semibold text-slate-800">
                {user.fullName}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                  isAdmin
                    ? "bg-indigo-600 text-white"
                    : "bg-emerald-600 text-white"
                }`}
              >
                {user.role}
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("Đăng xuất", "Logout")}</span>
            </button>
          </div>
        </header>

        {/* Demo Data Notice Banner */}
        {showDemoNotice && (
          <div className="border-b border-indigo-200/80 bg-indigo-50/90 px-4 py-2 text-xs text-indigo-900 sm:px-6">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  <strong>{t("Chế độ dữ liệu Demo & Sandbox:", "Demo & Sandbox Notice:")}</strong>{" "}
                  {t(
                    "Các bản ghi có nhãn DEMO được tách biệt với dữ liệu thật. Cổng thanh toán & vận chuyển chạy Sandbox an toàn khi chưa cấu hình khóa API thật.",
                    "Records tagged DEMO are separated from live data. Payment & shipping integrations safely run in Sandbox mode until live API keys are configured."
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoNotice(false)}
                className="rounded p-0.5 text-indigo-500 hover:bg-indigo-100 hover:text-indigo-800"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {isRouteForbidden ? <PermissionDeniedCard /> : children}
        </main>
      </div>
    </div>
  );
}
