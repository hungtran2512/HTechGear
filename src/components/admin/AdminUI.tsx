"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ShieldAlert,
  X,
} from "lucide-react";
import { useAdmin } from "./AdminContext";

export function AdminPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const normalized = (status || "").toUpperCase();
  let cls = "bg-slate-100 text-slate-700 border-slate-200";

  if (
    ["DELIVERED", "PAID", "ACTIVE", "PUBLISHED", "LIVE", "SUCCESS"].includes(
      normalized
    )
  ) {
    cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (
    ["CONFIRMED", "SHIPPING", "IN_TRANSIT", "PICKED_UP", "SANDBOX_PAID"].includes(
      normalized
    )
  ) {
    cls = "bg-sky-50 text-sky-700 border-sky-200";
  } else if (
    ["PENDING", "PACKING", "CREATED", "SANDBOX_PENDING", "SANDBOX", "DRAFT"].includes(
      normalized
    )
  ) {
    cls = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (
    ["CANCELLED", "FAILED", "REFUNDED", "INACTIVE", "UNPAID", "RETURNED"].includes(
      normalized
    )
  ) {
    cls = "bg-rose-50 text-rose-700 border-rose-200";
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cls}`}
    >
      {label ?? status}
    </span>
  );
}

export function ModeBadge({ mode }: { mode: string }) {
  const isLive = mode?.toUpperCase() === "LIVE";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ${
        isLive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-amber-200 bg-amber-50 text-amber-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isLive ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {isLive ? "LIVE" : "SANDBOX"}
    </span>
  );
}

export function DemoBadge() {
  return (
    <span className="inline-flex items-center rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-indigo-700 uppercase">
      DEMO
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === "ADMIN";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ${
        isAdmin
          ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/30"
          : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
      }`}
    >
      {role}
    </span>
  );
}

export function PermissionDeniedCard() {
  const { t } = useAdmin();
  return (
    <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <div className="mb-1 text-xs font-bold tracking-widest text-rose-600 uppercase">
        403 — {t("Không có quyền truy cập", "Permission Denied")}
      </div>
      <h2 className="text-xl font-bold text-slate-900">
        {t("Chức năng chỉ dành cho Quản trị viên (ADMIN)", "Administrator (ADMIN) Access Required")}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {t(
          "Tài khoản STAFF chỉ được phép truy cập Tổng quan, Đơn hàng và Khách hàng. Vui lòng liên hệ ADMIN nếu bạn cần cấp thêm quyền.",
          "STAFF accounts are restricted to Dashboard, Orders, and Customers. Please contact an ADMIN if you need elevated permissions."
        )}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/admin"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          {t("Về trang Tổng quan", "Back to Dashboard")}
        </Link>
        <Link
          href="/admin/orders"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {t("Quản lý Đơn hàng", "Manage Orders")}
        </Link>
      </div>
    </div>
  );
}

export function AdminLoading({ text }: { text?: string }) {
  const { t } = useAdmin();
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
      <Loader2 className="h-7 w-7 animate-spin text-cyan-600" />
      <p className="mt-3 text-sm font-medium">{text ?? t("Đang tải dữ liệu...", "Loading data...")}</p>
    </div>
  );
}

export function AdminErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function AdminSuccessBanner({
  message,
  onClose,
}: {
  message: string | null;
  onClose?: () => void;
}) {
  if (!message) return null;
  return (
    <div className="mb-4 flex items-center justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function AdminModal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = "max-w-2xl",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        className={`relative flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl`}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function PaginationBar({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}) {
  const { t } = useAdmin();
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-slate-600">
      <div>
        {t("Trang", "Page")} <span className="font-semibold text-slate-900">{page}</span> /{" "}
        <span className="font-semibold text-slate-900">{totalPages}</span>{" "}
        <span className="text-slate-400">
          ({total} {t("mục", "items")})
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("Trước", "Prev")}
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("Sau", "Next")}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
