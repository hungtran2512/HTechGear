"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Eye,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminPageHeader,
  DemoBadge,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminUI";
import { formatDate, formatVND } from "@/lib/format";

interface CustomerRow {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  isDemo: boolean;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

interface CustomerDetail {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  isDemo: boolean;
  createdAt: string;
  addresses: Array<{
    id: string;
    recipientName: string;
    phone: string;
    province: string;
    district: string;
    ward: string;
    street: string;
    isDefault: boolean;
  }>;
  orders: Array<{
    id: string;
    orderCode: string;
    status: string;
    paymentStatus: string;
    total: number;
    createdAt: string;
    items: Array<{ id: string; productName: string; quantity: number; price: number }>;
  }>;
}

export default function AdminCustomersPage() {
  const { locale, t, dict } = useAdmin();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [demoFilter, setDemoFilter] = useState("all");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<CustomerDetail | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (q.trim()) params.set("q", q.trim());
      if (demoFilter !== "all") params.set("demo", demoFilter);

      const res = await fetch(`/api/admin/customers?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load customers");
      setCustomers(json.customers ?? []);
      setTotalPages(json.pagination?.totalPages ?? 1);
      setTotal(json.pagination?.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load customers");
    } finally {
      setLoading(false);
    }
  }, [page, q, demoFilter]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openCustomerDrawer = async (id: string) => {
    setDrawerOpen(true);
    setDetailLoading(true);
    setDetail(null);
    try {
      const res = await fetch(`/api/admin/customers/${id}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load customer");
      setDetail(json.customer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load customer");
      setDrawerOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Danh sách Khách hàng", "Customer Directory")}
        subtitle={t(
          "Tra cứu thông tin khách hàng, số đơn hàng đã đặt và lịch sử chi tiêu.",
          "Search customers, view order counts, addresses, and purchase history."
        )}
        actions={
          <button
            type="button"
            onClick={loadCustomers}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {t("Làm mới", "Refresh")}
          </button>
        }
      />

      <AdminErrorBanner message={error} />

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder={t(
              "Tìm theo tên, email hoặc số điện thoại...",
              "Search by name, email, or phone..."
            )}
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <select
          value={demoFilter}
          onChange={(e) => {
            setPage(1);
            setDemoFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:w-52"
        >
          <option value="all">{t("Tất cả (Thật + Demo)", "All (Real + Demo)")}</option>
          <option value="exclude">{t("Chỉ khách thật", "Real customers only")}</option>
          <option value="only">{t("Chỉ khách Demo", "Demo customers only")}</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <AdminLoading />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">{t("Khách hàng", "Customer")}</th>
                  <th className="px-4 py-3">{t("Liên hệ", "Contact")}</th>
                  <th className="px-4 py-3 text-center">{t("Số đơn", "Orders")}</th>
                  <th className="px-4 py-3 text-right">{t("Tổng chi tiêu", "Total Spent")}</th>
                  <th className="px-4 py-3">{t("Ngày đăng ký", "Joined")}</th>
                  <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      {t("Không có khách hàng nào", "No customers found")}
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {c.fullName}
                          </span>
                          {c.isDemo && <DemoBadge />}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs text-slate-700">{c.email}</p>
                        <p className="text-xs text-slate-400">{c.phone || "—"}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                          {c.orderCount}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                        {formatVND(c.totalSpent, locale)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(c.createdAt, locale)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openCustomerDrawer(c.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t("Chi tiết", "View")}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PaginationBar
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />

      {/* Slide-over Detail Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">
                {t("Hồ sơ Khách hàng", "Customer Profile")}
              </h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {detailLoading || !detail ? (
                <AdminLoading />
              ) : (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-bold text-slate-900">
                        {detail.fullName}
                      </h4>
                      {detail.isDemo && <DemoBadge />}
                    </div>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {detail.email}
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {detail.phone || "—"}
                      </p>
                    </div>
                  </div>

                  {/* Addresses */}
                  <div>
                    <h5 className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                      <MapPin className="h-3.5 w-3.5" />
                      {t("Sổ địa chỉ", "Saved Addresses")} ({detail.addresses.length})
                    </h5>
                    {detail.addresses.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        {t("Chưa có địa chỉ đã lưu", "No saved addresses")}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {detail.addresses.map((a) => (
                          <div
                            key={a.id}
                            className="rounded-xl border border-slate-200 p-3 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-900">
                                {a.recipientName} · {a.phone}
                              </span>
                              {a.isDefault && (
                                <span className="rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-bold text-cyan-700">
                                  {t("Mặc định", "Default")}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-slate-600">
                              {[a.street, a.ward, a.district, a.province]
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Orders */}
                  <div>
                    <h5 className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {t("Lịch sử đơn hàng", "Order History")} ({detail.orders.length})
                    </h5>
                    {detail.orders.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        {t("Khách hàng chưa có đơn hàng nào", "No orders yet")}
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {detail.orders.map((o) => (
                          <div
                            key={o.id}
                            className="rounded-xl border border-slate-200 p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-slate-900">
                                {o.orderCode}
                              </span>
                              <StatusBadge
                                status={o.status}
                                label={
                                  dict.orderStatus[
                                    o.status as keyof typeof dict.orderStatus
                                  ] ?? o.status
                                }
                              />
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                              <span>{formatDate(o.createdAt, locale)}</span>
                              <span className="font-bold text-slate-900">
                                {formatVND(o.total, locale)}
                              </span>
                            </div>
                            <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-600">
                              {o.items.map((it) => (
                                <li key={it.id} className="flex justify-between">
                                  <span className="truncate pr-2">
                                    {it.productName} × {it.quantity}
                                  </span>
                                  <span className="shrink-0 font-medium">
                                    {formatVND(it.price * it.quantity, locale)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
