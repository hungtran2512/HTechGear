"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Truck } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminPageHeader,
  AdminSuccessBanner,
  DemoBadge,
  ModeBadge,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminUI";
import { formatDate, formatVND } from "@/lib/format";

interface CarrierStatus {
  provider: string;
  mode: string;
}

interface ShipmentRow {
  id: string;
  orderId: string;
  provider: string;
  mode: string;
  trackingCode: string;
  fee: number;
  status: string;
  estimatedDelivery: string | null;
  createdAt: string;
  order: {
    id: string;
    orderCode: string;
    status: string;
    total: number;
    isDemo: boolean;
  } | null;
}

export default function AdminShipmentsPage() {
  const { locale, t, dict } = useAdmin();
  const [carriers, setCarriers] = useState<CarrierStatus[]>([]);
  const [shipments, setShipments] = useState<ShipmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [provider, setProvider] = useState("");
  const [status, setStatus] = useState("");

  const loadShipments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (provider) params.set("provider", provider);
      if (status) params.set("status", status);

      const res = await fetch(`/api/admin/shipments?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load shipments");
      setCarriers(json.carriers ?? []);
      setShipments(json.shipments ?? []);
      setTotalPages(json.pagination?.totalPages ?? 1);
      setTotal(json.pagination?.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shipments");
    } finally {
      setLoading(false);
    }
  }, [page, provider, status]);

  useEffect(() => {
    loadShipments();
  }, [loadShipments]);

  const handleSync = async (row: ShipmentRow) => {
    setSyncingId(row.id);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/orders/${row.orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SYNC_TRACKING" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Sync failed");
      setSuccess(
        t(
          `Đã đồng bộ vận đơn ${row.trackingCode} → ${json.shipment?.status}`,
          `Synced waybill ${row.trackingCode} → ${json.shipment?.status}`
        )
      );
      loadShipments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Giám sát Vận chuyển", "Shipments & Waybills")}
        subtitle={t(
          "Theo dõi trạng thái tích hợp GHN, GHTK, Viettel Post và danh sách vận đơn.",
          "Monitor GHN, GHTK, Viettel Post carrier integration modes and waybill statuses."
        )}
        actions={
          <button
            type="button"
            onClick={loadShipments}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {t("Làm mới", "Refresh")}
          </button>
        }
      />

      <AdminErrorBanner message={error} />
      <AdminSuccessBanner message={success} onClose={() => setSuccess(null)} />

      {/* Carrier Status Cards */}
      {carriers.length > 0 && (
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {carriers.map((c) => (
            <div
              key={c.provider}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                  <Truck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {dict.shippingProvider[
                      c.provider as keyof typeof dict.shippingProvider
                    ] ?? c.provider}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400">
                    {c.provider}
                  </p>
                </div>
              </div>
              <ModeBadge mode={c.mode} />
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <select
          value={provider}
          onChange={(e) => {
            setPage(1);
            setProvider(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả đơn vị vận chuyển", "All carriers")}</option>
          <option value="GHN">GHN</option>
          <option value="GHTK">GHTK</option>
          <option value="VIETTEL_POST">VIETTEL_POST</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả trạng thái vận đơn", "All shipment statuses")}</option>
          <option value="CREATED">CREATED</option>
          <option value="PICKED_UP">PICKED_UP</option>
          <option value="IN_TRANSIT">IN_TRANSIT</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="RETURNED">RETURNED</option>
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
                  <th className="px-4 py-3">{t("Mã vận đơn", "Tracking Code")}</th>
                  <th className="px-4 py-3">{t("Đơn hàng", "Order")}</th>
                  <th className="px-4 py-3">{t("Hãng / Chế độ", "Carrier / Mode")}</th>
                  <th className="px-4 py-3 text-right">{t("Phí ship", "Fee")}</th>
                  <th className="px-4 py-3">{t("Trạng thái", "Status")}</th>
                  <th className="px-4 py-3">{t("Ngày tạo", "Created")}</th>
                  <th className="px-4 py-3 text-right">{t("Đồng bộ", "Sync")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shipments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      {t("Chưa có vận đơn nào", "No shipments found")}
                    </td>
                  </tr>
                ) : (
                  shipments.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs font-bold text-cyan-700">
                          {s.trackingCode}
                        </p>
                        {s.estimatedDelivery && (
                          <p className="text-[11px] text-slate-400">
                            ETA: {s.estimatedDelivery}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {s.order?.orderCode || "—"}
                          </span>
                          {s.order?.isDemo && <DemoBadge />}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {s.provider}
                          </span>
                          <ModeBadge mode={s.mode} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                        {formatVND(s.fee, locale)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={s.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(s.createdAt, locale)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={syncingId === s.id || s.status === "DELIVERED"}
                          onClick={() => handleSync(s)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${
                              syncingId === s.id ? "animate-spin" : ""
                            }`}
                          />
                          Sync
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
    </div>
  );
}
