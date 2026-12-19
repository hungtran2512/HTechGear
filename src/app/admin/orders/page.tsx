"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Eye,
  PackageCheck,
  RefreshCw,
  Search,
  Send,
  Truck,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  AdminSuccessBanner,
  DemoBadge,
  ModeBadge,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminUI";
import { formatDate, formatVND } from "@/lib/format";

interface OrderItem {
  id: string;
  productName: string;
  sku: string;
  price: number;
  quantity: number;
}

interface ShipmentRecord {
  id: string;
  provider: string;
  mode: string;
  trackingCode: string;
  fee: number;
  status: string;
  estimatedDelivery: string | null;
  createdAt: string;
}

interface PaymentTx {
  id: string;
  provider: string;
  mode: string;
  transactionRef: string;
  amount: number;
  status: string;
  createdAt: string;
}

interface AdminOrder {
  id: string;
  orderCode: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  shippingProvider: string | null;
  trackingCode: string | null;
  shippingStatus: string | null;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  voucherCode: string | null;
  note: string | null;
  isDemo: boolean;
  createdAt: string;
  shippingAddress: {
    recipientName?: string;
    phone?: string;
    province?: string;
    district?: string;
    ward?: string;
    street?: string;
  };
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
  } | null;
  items: OrderItem[];
  shipments: ShipmentRecord[];
  paymentTransactions: PaymentTx[];
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PACKING",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
] as const;

const PAYMENT_STATUSES = [
  "UNPAID",
  "SANDBOX_PENDING",
  "SANDBOX_PAID",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

const SHIPPING_PROVIDERS = ["GHN", "GHTK", "VIETTEL_POST"] as const;

export default function AdminOrdersPage() {
  const { locale, t, dict } = useAdmin();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [demoFilter, setDemoFilter] = useState("all");

  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editPaymentStatus, setEditPaymentStatus] = useState("");
  const [editNote, setEditNote] = useState("");
  const [selectedCarrier, setSelectedCarrier] =
    useState<(typeof SHIPPING_PROVIDERS)[number]>("GHN");
  const [actionBusy, setActionBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (q.trim()) params.set("q", q.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (paymentFilter) params.set("paymentStatus", paymentFilter);
      if (demoFilter !== "all") params.set("demo", demoFilter);

      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load orders");
      setOrders(json.orders ?? []);
      setTotalPages(json.pagination?.totalPages ?? 1);
      setTotal(json.pagination?.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [page, q, statusFilter, paymentFilter, demoFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrderModal = (order: AdminOrder) => {
    setSelected(order);
    setEditStatus(order.status);
    setEditPaymentStatus(order.paymentStatus);
    setEditNote(order.note ?? "");
    const carrier = (order.shippingProvider || "GHN") as (typeof SHIPPING_PROVIDERS)[number];
    setSelectedCarrier(
      SHIPPING_PROVIDERS.includes(carrier) ? carrier : "GHN"
    );
  };

  const patchOrder = async (payload: Record<string, unknown>, okMsg: string) => {
    if (!selected) return;
    setActionBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update order");

      const updated: AdminOrder = {
        ...selected,
        ...json.order,
      };
      setSelected(updated);
      setEditStatus(updated.status);
      setEditPaymentStatus(updated.paymentStatus);
      setEditNote(updated.note ?? "");
      setSuccess(okMsg);
      loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Quản lý Đơn hàng", "Order Management")}
        subtitle={t(
          "Cập nhật trạng thái đơn, tạo vận đơn GHN/GHTK/Viettel Post và đồng bộ trạng thái giao hàng.",
          "Update order statuses, create GHN/GHTK/Viettel Post waybills, and sync shipment tracking."
        )}
        actions={
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {t("Làm mới", "Refresh")}
          </button>
        }
      />

      <AdminErrorBanner message={error} />
      <AdminSuccessBanner message={success} onClose={() => setSuccess(null)} />

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder={t(
              "Tìm mã đơn, mã vận đơn, tên/email khách...",
              "Search order code, tracking, customer..."
            )}
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả trạng thái đơn", "All order statuses")}</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {dict.orderStatus[st]}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => {
            setPage(1);
            setPaymentFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả thanh toán", "All payment statuses")}</option>
          {PAYMENT_STATUSES.map((ps) => (
            <option key={ps} value={ps}>
              {dict.paymentStatus[ps]}
            </option>
          ))}
        </select>

        <select
          value={demoFilter}
          onChange={(e) => {
            setPage(1);
            setDemoFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="all">{t("Tất cả (Thật + Demo)", "All (Real + Demo)")}</option>
          <option value="exclude">{t("Chỉ đơn thật", "Real orders only")}</option>
          <option value="only">{t("Chỉ đơn Demo", "Demo orders only")}</option>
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
                  <th className="px-4 py-3">{t("Mã đơn", "Order")}</th>
                  <th className="px-4 py-3">{t("Khách hàng", "Customer")}</th>
                  <th className="px-4 py-3">{t("Tổng tiền", "Total")}</th>
                  <th className="px-4 py-3">{t("Thanh toán", "Payment")}</th>
                  <th className="px-4 py-3">{t("Trạng thái", "Status")}</th>
                  <th className="px-4 py-3">{t("Vận chuyển", "Shipping")}</th>
                  <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      {t("Không tìm thấy đơn hàng phù hợp", "No matching orders")}
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {order.orderCode}
                          </span>
                          {order.isDemo && <DemoBadge />}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {formatDate(order.createdAt, locale)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">
                          {order.shippingAddress?.recipientName ||
                            order.user?.fullName ||
                            "—"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {order.user?.email || order.shippingAddress?.phone || ""}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">
                          {formatVND(order.total, locale)}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {order.items.length} {t("sản phẩm", "items")}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={order.paymentStatus}
                          label={
                            dict.paymentStatus[
                              order.paymentStatus as keyof typeof dict.paymentStatus
                            ] ?? order.paymentStatus
                          }
                        />
                        <p className="mt-1 text-[11px] font-medium text-slate-500">
                          {order.paymentMethod}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={order.status}
                          label={
                            dict.orderStatus[
                              order.status as keyof typeof dict.orderStatus
                            ] ?? order.status
                          }
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        {order.trackingCode ? (
                          <div>
                            <span className="font-mono text-xs font-semibold text-slate-800">
                              {order.trackingCode}
                            </span>
                            <p className="text-[11px] text-slate-500">
                              {order.shippingProvider} · {order.shippingStatus || "CREATED"}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {t("Chưa tạo vận đơn", "No waybill")}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openOrderModal(order)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t("Chi tiết", "Manage")}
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

      {/* Order Detail & Actions Modal */}
      <AdminModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected
            ? `${t("Đơn hàng", "Order")} #${selected.orderCode}`
            : ""
        }
        subtitle={
          selected ? formatDate(selected.createdAt, locale) : undefined
        }
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-6">
            {/* Customer & Address */}
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  {t("Thông tin khách hàng", "Customer")}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {selected.user?.fullName || selected.shippingAddress?.recipientName}
                </p>
                <p className="text-xs text-slate-600">{selected.user?.email}</p>
                <p className="text-xs text-slate-600">
                  {selected.shippingAddress?.phone || selected.user?.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  {t("Địa chỉ giao hàng", "Shipping Address")}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {selected.shippingAddress?.recipientName || "—"}
                </p>
                <p className="text-xs text-slate-600">
                  {[
                    selected.shippingAddress?.street,
                    selected.shippingAddress?.ward,
                    selected.shippingAddress?.district,
                    selected.shippingAddress?.province,
                  ]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </p>
              </div>
            </div>

            {/* Items */}
            <div>
              <h4 className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                {t("Sản phẩm trong đơn", "Order Items")}
              </h4>
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2">{t("Sản phẩm", "Product")}</th>
                      <th className="px-3 py-2 text-center">SL</th>
                      <th className="px-3 py-2 text-right">{t("Đơn giá", "Price")}</th>
                      <th className="px-3 py-2 text-right">{t("Thành tiền", "Subtotal")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selected.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2">
                          <p className="font-semibold text-slate-900">{item.productName}</p>
                          <p className="font-mono text-[11px] text-slate-400">{item.sku}</p>
                        </td>
                        <td className="px-3 py-2 text-center font-semibold">
                          x{item.quantity}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {formatVND(item.price, locale)}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-slate-900">
                          {formatVND(item.price * item.quantity, locale)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex flex-col items-end space-y-1 text-xs text-slate-600">
                <div>
                  {t("Tạm tính:", "Subtotal:")}{" "}
                  <strong className="text-slate-900">
                    {formatVND(selected.subtotal, locale)}
                  </strong>
                </div>
                {selected.discount > 0 && (
                  <div className="text-emerald-700">
                    {t("Giảm giá", "Discount")}
                    {selected.voucherCode ? ` (${selected.voucherCode})` : ""}: -
                    {formatVND(selected.discount, locale)}
                  </div>
                )}
                <div>
                  {t("Phí vận chuyển:", "Shipping:")}{" "}
                  <strong className="text-slate-900">
                    {formatVND(selected.shippingFee, locale)}
                  </strong>
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {t("Tổng cộng:", "Total:")}{" "}
                  <span className="text-cyan-700">
                    {formatVND(selected.total, locale)}
                  </span>
                </div>
              </div>
            </div>

            {/* Update Status Form */}
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                <PackageCheck className="h-4 w-4 text-cyan-600" />
                {t("Cập nhật trạng thái đơn hàng", "Update Order Status")}
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    {t("Trạng thái đơn", "Order Status")}
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {dict.orderStatus[st]} ({st})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    {t("Trạng thái thanh toán", "Payment Status")}
                  </label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {PAYMENT_STATUSES.map((ps) => (
                      <option key={ps} value={ps}>
                        {dict.paymentStatus[ps]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-3">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {t("Ghi chú nội bộ", "Order Note")}
                </label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() =>
                    patchOrder(
                      {
                        action: "UPDATE_STATUS",
                        status: editStatus,
                        paymentStatus: editPaymentStatus,
                        note: editNote,
                      },
                      t("Đã cập nhật trạng thái đơn hàng.", "Order status updated.")
                    )
                  }
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {t("Lưu trạng thái", "Save Status")}
                </button>
              </div>
            </div>

            {/* Shipping Waybill & Sync */}
            <div className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                <Truck className="h-4 w-4 text-cyan-600" />
                {t(
                  "Vận đơn & Đồng bộ giao vận (GHN / GHTK / Viettel Post)",
                  "Shipping Waybill & Tracking Sync (GHN / GHTK / Viettel Post)"
                )}
              </h4>

              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[180px] flex-1">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    {t("Đơn vị vận chuyển", "Carrier")}
                  </label>
                  <select
                    value={selectedCarrier}
                    onChange={(e) =>
                      setSelectedCarrier(
                        e.target.value as (typeof SHIPPING_PROVIDERS)[number]
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {SHIPPING_PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {dict.shippingProvider[p]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() =>
                    patchOrder(
                      {
                        action: "CREATE_SHIPMENT",
                        shippingProvider: selectedCarrier,
                      },
                      t("Đã tạo vận đơn mới thành công.", "Shipping waybill created.")
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {t("Tạo vận đơn", "Create Waybill")}
                </button>

                {selected.shipments.length > 0 && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() =>
                      patchOrder(
                        { action: "SYNC_TRACKING" },
                        t(
                          "Đã đồng bộ trạng thái vận đơn mới nhất.",
                          "Shipping tracking status synced."
                        )
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${actionBusy ? "animate-spin" : ""}`} />
                    {t("Đồng bộ trạng thái giao hàng", "Sync Shipping Status")}
                  </button>
                )}
              </div>

              {selected.shipments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {selected.shipments.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{s.provider}</span>
                        <ModeBadge mode={s.mode} />
                        <span className="font-mono font-semibold text-cyan-700">
                          {s.trackingCode}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={s.status} />
                        {s.estimatedDelivery && (
                          <span className="text-slate-400">
                            ETA: {s.estimatedDelivery}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
