"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CreditCard, RefreshCw } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminPageHeader,
  DemoBadge,
  ModeBadge,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminUI";
import { formatDate, formatVND } from "@/lib/format";

interface GatewayStatus {
  provider: string;
  mode: string;
  enabled: boolean;
  readyForActivation?: boolean;
}

interface PaymentTxRow {
  id: string;
  provider: string;
  mode: string;
  transactionRef: string;
  amount: number;
  status: string;
  createdAt: string;
  order: {
    id: string;
    orderCode: string;
    status: string;
    isDemo: boolean;
    user: { email: string; fullName: string } | null;
  } | null;
}

export default function AdminPaymentsPage() {
  const { locale, t, dict } = useAdmin();
  const [gateways, setGateways] = useState<GatewayStatus[]>([]);
  const [transactions, setTransactions] = useState<PaymentTxRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [provider, setProvider] = useState("");
  const [mode, setMode] = useState("");
  const [status, setStatus] = useState("");

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (provider) params.set("provider", provider);
      if (mode) params.set("mode", mode);
      if (status) params.set("status", status);

      const res = await fetch(`/api/admin/payments?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load payments");
      setGateways(json.gateways ?? []);
      setTransactions(json.transactions ?? []);
      setTotalPages(json.pagination?.totalPages ?? 1);
      setTotal(json.pagination?.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [page, provider, mode, status]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  return (
    <div>
      <AdminPageHeader
        title={t("Giám sát Thanh toán", "Payment Transactions")}
        subtitle={t(
          "Theo dõi trạng thái cổng thanh toán (SANDBOX / LIVE) và lịch sử giao dịch đơn hàng.",
          "Monitor payment gateway modes (SANDBOX / LIVE) and transaction logs."
        )}
        actions={
          <button
            type="button"
            onClick={loadPayments}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {t("Làm mới", "Refresh")}
          </button>
        }
      />

      <AdminErrorBanner message={error} />

      {/* Gateway Mode Cards */}
      {gateways.length > 0 && (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {gateways.map((gw) => (
            <div
              key={gw.provider}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <CreditCard className="h-3.5 w-3.5 text-cyan-600" />
                  {gw.provider}
                </span>
                <ModeBadge mode={gw.mode} />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                {gw.readyForActivation
                  ? t("Sẵn sàng kích hoạt khi thêm key", "Ready when API key added")
                  : gw.mode === "LIVE"
                  ? t("Đang hoạt động (Live)", "Active (Live)")
                  : t("Mô phỏng an toàn (Sandbox)", "Safe Sandbox Simulation")}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <select
          value={provider}
          onChange={(e) => {
            setPage(1);
            setProvider(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả cổng thanh toán", "All providers")}</option>
          <option value="COD">COD</option>
          <option value="BANK_QR">BANK_QR (VietQR)</option>
          <option value="MOMO">MoMo</option>
          <option value="VNPAY">VNPay</option>
          <option value="CARD">CARD (Stripe/OnePay)</option>
        </select>

        <select
          value={mode}
          onChange={(e) => {
            setPage(1);
            setMode(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả chế độ", "All modes")}</option>
          <option value="LIVE">LIVE</option>
          <option value="SANDBOX">SANDBOX</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả trạng thái", "All statuses")}</option>
          <option value="UNPAID">UNPAID</option>
          <option value="SANDBOX_PENDING">SANDBOX_PENDING</option>
          <option value="SANDBOX_PAID">SANDBOX_PAID</option>
          <option value="PAID">PAID</option>
          <option value="FAILED">FAILED</option>
          <option value="REFUNDED">REFUNDED</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <AdminLoading />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">{t("Mã giao dịch", "Transaction Ref")}</th>
                  <th className="px-4 py-3">{t("Đơn hàng", "Order")}</th>
                  <th className="px-4 py-3">{t("Cổng / Chế độ", "Provider / Mode")}</th>
                  <th className="px-4 py-3 text-right">{t("Số tiền", "Amount")}</th>
                  <th className="px-4 py-3">{t("Trạng thái", "Status")}</th>
                  <th className="px-4 py-3 text-right">{t("Thời gian", "Created")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      {t("Chưa có giao dịch thanh toán nào", "No payment transactions found")}
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                        {tx.transactionRef}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {tx.order?.orderCode || "—"}
                          </span>
                          {tx.order?.isDemo && <DemoBadge />}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {tx.order?.user?.email || ""}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {tx.provider}
                          </span>
                          <ModeBadge mode={tx.mode} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                        {formatVND(tx.amount, locale)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={tx.status}
                          label={
                            dict.paymentStatus[
                              tx.status as keyof typeof dict.paymentStatus
                            ] ?? tx.status
                          }
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-slate-500">
                        {formatDate(tx.createdAt, locale)}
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
