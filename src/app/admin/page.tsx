"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminPageHeader,
  DemoBadge,
  StatusBadge,
} from "@/components/admin/AdminUI";
import { formatDate, formatVND } from "@/lib/format";

const DashboardCharts = dynamic(
  () => import("@/components/admin/DashboardCharts"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 w-full flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 animate-pulse">
        <div className="h-3 w-36 rounded bg-slate-200" />
        <div className="flex flex-1 items-end gap-3 pt-6">
          <div className="h-1/3 flex-1 rounded-t bg-slate-200/80" />
          <div className="h-2/3 flex-1 rounded-t bg-slate-200/80" />
          <div className="h-1/2 flex-1 rounded-t bg-slate-200/80" />
          <div className="h-4/5 flex-1 rounded-t bg-slate-200/80" />
          <div className="h-3/5 flex-1 rounded-t bg-slate-200/80" />
          <div className="h-2/5 flex-1 rounded-t bg-slate-200/80" />
          <div className="h-3/4 flex-1 rounded-t bg-slate-200/80" />
        </div>
        <div className="mt-3 h-2.5 w-full rounded bg-slate-200/70" />
      </div>
    ),
  }
);

interface DashboardData {
  summary: {
    realRevenue: number;
    demoRevenue: number;
    totalRevenue: number;
    realOrderCount: number;
    demoOrderCount: number;
    totalOrderCount: number;
    realCustomerCount: number;
    demoCustomerCount: number;
    totalCustomerCount: number;
    totalProducts: number;
    lowStockProducts: number;
  };
  statusBreakdown: Record<string, number>;
  dailyRevenue: Array<{
    date: string;
    realRevenue: number;
    demoRevenue: number;
    realOrders: number;
    demoOrders: number;
  }>;
  topProducts: Array<{
    productId: string;
    productName: string;
    sku: string;
    unitsSold: number;
  }>;
  recentOrders: Array<{
    id: string;
    orderCode: string;
    status: string;
    paymentStatus: string;
    paymentMethod: string;
    total: number;
    isDemo: boolean;
    createdAt: string;
    user: { fullName: string; email: string } | null;
    _count: { items: number };
  }>;
}

export default function AdminDashboardPage() {
  const { locale, t, dict } = useAdmin();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState(14);
  const [scope, setScope] = useState<"all" | "real" | "demo">("all");
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/dashboard?days=${days}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load dashboard");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return <AdminLoading />;
  }

  const summary = data?.summary;
  const displayedRevenue =
    scope === "real"
      ? summary?.realRevenue ?? 0
      : scope === "demo"
      ? summary?.demoRevenue ?? 0
      : summary?.totalRevenue ?? 0;

  const displayedOrders =
    scope === "real"
      ? summary?.realOrderCount ?? 0
      : scope === "demo"
      ? summary?.demoOrderCount ?? 0
      : summary?.totalOrderCount ?? 0;

  const displayedCustomers =
    scope === "real"
      ? summary?.realCustomerCount ?? 0
      : scope === "demo"
      ? summary?.demoCustomerCount ?? 0
      : summary?.totalCustomerCount ?? 0;

  const chartData = (data?.dailyRevenue ?? []).map((d) => ({
    ...d,
    label: d.date.slice(5),
    totalOrders: d.realOrders + d.demoOrders,
  }));

  const filteredRecentOrders = (data?.recentOrders ?? []).filter((o) => {
    if (scope === "real") return !o.isDemo;
    if (scope === "demo") return o.isDemo;
    return true;
  });

  const orderStatuses = [
    "PENDING",
    "CONFIRMED",
    "PACKING",
    "SHIPPING",
    "DELIVERED",
    "CANCELLED",
  ] as const;

  return (
    <div>
      <AdminPageHeader
        title={t("Tổng quan kinh doanh", "Business Dashboard")}
        subtitle={t(
          "Theo dõi doanh thu, đơn hàng, khách hàng và tồn kho theo thời gian thực.",
          "Monitor revenue, orders, customers, and inventory in real time."
        )}
        actions={
          <>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
              {(["all", "real", "demo"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScope(s)}
                  className={`rounded-lg px-3 py-1.5 transition-colors ${
                    scope === s
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {s === "all"
                    ? t("Tất cả", "All")
                    : s === "real"
                    ? t("Dữ liệu thật", "Real Only")
                    : t("Dữ liệu Demo", "Demo Only")}
                </button>
              ))}
            </div>

            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <option value={7}>{t("7 ngày qua", "Last 7 days")}</option>
              <option value={14}>{t("14 ngày qua", "Last 14 days")}</option>
              <option value={30}>{t("30 ngày qua", "Last 30 days")}</option>
            </select>

            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              {t("Làm mới", "Refresh")}
            </button>
          </>
        }
      />

      <AdminErrorBanner message={error} />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {t("Doanh thu", "Total Revenue")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {formatVND(displayedRevenue, locale)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {t("Thật:", "Real:")}{" "}
            <strong className="text-emerald-700">
              {formatVND(summary?.realRevenue ?? 0, locale)}
            </strong>{" "}
            · Demo:{" "}
            <strong className="text-indigo-600">
              {formatVND(summary?.demoRevenue ?? 0, locale)}
            </strong>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {t("Đơn hàng", "Orders")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShoppingCart className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {displayedOrders.toLocaleString()}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {t("Thật:", "Real:")}{" "}
            <strong className="text-emerald-700">
              {summary?.realOrderCount ?? 0}
            </strong>{" "}
            · Demo:{" "}
            <strong className="text-indigo-600">
              {summary?.demoOrderCount ?? 0}
            </strong>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {t("Khách hàng", "Customers")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {displayedCustomers.toLocaleString()}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {t("Thật:", "Real:")}{" "}
            <strong className="text-emerald-700">
              {summary?.realCustomerCount ?? 0}
            </strong>{" "}
            · Demo:{" "}
            <strong className="text-indigo-600">
              {summary?.demoCustomerCount ?? 0}
            </strong>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {t("Sản phẩm đang bán", "Active Products")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {(summary?.totalProducts ?? 0).toLocaleString()}
          </p>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            {summary?.lowStockProducts ?? 0}{" "}
            {t("sản phẩm sắp hết hàng (≤ 5)", "low stock items (≤ 5)")}
          </p>
        </div>
      </div>

      {/* Order Status Breakdown */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {orderStatuses.map((st) => (
          <div
            key={st}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
          >
            <span className="text-xs font-medium text-slate-600">
              {dict.orderStatus[st]}
            </span>
            <span className="text-sm font-bold text-slate-900">
              {data?.statusBreakdown?.[st] ?? 0}
            </span>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {t(
                `Biểu đồ Doanh thu & Đơn hàng (${days} ngày)`,
                `Revenue & Orders Chart (${days} days)`
              )}
            </h2>
            <p className="text-xs text-slate-500">
              {t(
                "Tách biệt doanh thu đơn hàng thật (Real) và đơn hàng mẫu (Demo)",
                "Separated Real vs Demo order revenue"
              )}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setChartType("area")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 ${
                chartType === "area"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              {t("Doanh thu", "Revenue")}
            </button>
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 ${
                chartType === "bar"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              {t("Số đơn", "Orders")}
            </button>
          </div>
        </div>

        <DashboardCharts
          chartType={chartType}
          scope={scope}
          locale={locale}
          data={chartData}
          labels={{
            realRevenue: t("Doanh thu thật", "Real Revenue"),
            demoRevenue: t("Doanh thu Demo", "Demo Revenue"),
            realOrders: t("Đơn thật", "Real Orders"),
            demoOrders: t("Đơn Demo", "Demo Orders"),
          }}
        />
      </div>

      {/* Bottom grid: Top Selling Products & Recent Orders */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Top Selling Products */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {t("Sản phẩm bán chạy", "Top Selling Products")}
            </h2>
          </div>
          {(data?.topProducts?.length ?? 0) === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              {t("Chưa có dữ liệu bán hàng", "No sales data yet")}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data!.topProducts.map((p, idx) => (
                <div
                  key={`${p.productId}-${idx}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {p.productName}
                      </p>
                      <p className="font-mono text-xs text-slate-400">{p.sku}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-cyan-50 px-2.5 py-1 text-xs font-bold text-cyan-700">
                    {p.unitsSold} {t("đã bán", "sold")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {t("Đơn hàng gần đây", "Recent Orders")}
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-700"
            >
              {t("Xem tất cả", "View all")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                  <th className="pb-2.5 pr-3">{t("Mã đơn", "Order")}</th>
                  <th className="pb-2.5 pr-3">{t("Khách hàng", "Customer")}</th>
                  <th className="pb-2.5 pr-3">{t("Tổng tiền", "Total")}</th>
                  <th className="pb-2.5 pr-3">{t("Trạng thái", "Status")}</th>
                  <th className="pb-2.5 text-right">{t("Ngày tạo", "Date")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecentOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-sm text-slate-400"
                    >
                      {t("Không có đơn hàng nào", "No orders found")}
                    </td>
                  </tr>
                ) : (
                  filteredRecentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {order.orderCode}
                          </span>
                          {order.isDemo && <DemoBadge />}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {order._count.items} {t("SP", "items")} · {order.paymentMethod}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-800">
                          {order.user?.fullName || "—"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {order.user?.email || ""}
                        </p>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-slate-900">
                        {formatVND(order.total, locale)}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge
                          status={order.status}
                          label={
                            dict.orderStatus[
                              order.status as keyof typeof dict.orderStatus
                            ] ?? order.status
                          }
                        />
                      </td>
                      <td className="py-3 text-right text-xs text-slate-500">
                        {formatDate(order.createdAt, locale)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
