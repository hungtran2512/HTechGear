"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  AdminSuccessBanner,
  DemoBadge,
  StatusBadge,
} from "@/components/admin/AdminUI";
import { formatDate, formatVND } from "@/lib/format";

interface AdminVoucher {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minOrderValue: number;
  maxDiscount: number | null;
  usageLimit: number;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  isDemo: boolean;
}

const emptyForm = {
  code: "",
  type: "PERCENT" as "PERCENT" | "FIXED",
  value: "10",
  minOrderValue: "0",
  maxDiscount: "",
  usageLimit: "100",
  expiresAt: "",
  isActive: true,
  isDemo: false,
};

export default function AdminVouchersPage() {
  const { locale, t } = useAdmin();
  const [vouchers, setVouchers] = useState<AdminVoucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadVouchers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/vouchers", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load vouchers");
      setVouchers(json.vouchers ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load vouchers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (v: AdminVoucher) => {
    setEditingId(v.id);
    setForm({
      code: v.code,
      type: v.type,
      value: String(v.value),
      minOrderValue: String(v.minOrderValue),
      maxDiscount: v.maxDiscount ? String(v.maxDiscount) : "",
      usageLimit: String(v.usageLimit),
      expiresAt: v.expiresAt ? v.expiresAt.slice(0, 16) : "",
      isActive: v.isActive,
      isDemo: v.isDemo,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Math.max(1, Math.round(Number(form.value) || 1)),
        minOrderValue: Math.max(0, Math.round(Number(form.minOrderValue) || 0)),
        maxDiscount:
          form.maxDiscount.trim() !== "" && Number(form.maxDiscount) > 0
            ? Math.round(Number(form.maxDiscount))
            : null,
        usageLimit: Math.max(1, Math.round(Number(form.usageLimit) || 100)),
        expiresAt: form.expiresAt
          ? new Date(form.expiresAt).toISOString()
          : null,
        isActive: form.isActive,
        isDemo: form.isDemo,
      };
      const url = editingId
        ? `/api/admin/vouchers/${editingId}`
        : "/api/admin/vouchers";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save voucher");
      setModalOpen(false);
      setSuccess(
        editingId
          ? t("Đã cập nhật mã giảm giá.", "Voucher updated.")
          : t("Đã tạo mã giảm giá mới.", "Voucher created.")
      );
      loadVouchers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save voucher");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (v: AdminVoucher) => {
    if (!window.confirm(t(`Xóa mã giảm giá "${v.code}"?`, `Delete voucher "${v.code}"?`))) {
      return;
    }
    setError(null);
    try {
      const res = await fetch(`/api/admin/vouchers/${v.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete voucher");
      setSuccess(t("Đã xóa mã giảm giá.", "Voucher deleted."));
      loadVouchers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete voucher");
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Quản lý Mã giảm giá (Voucher)", "Vouchers & Promotions")}
        subtitle={t(
          "Tạo mã giảm theo phần trăm (%) hoặc số tiền cố định (VND), giới hạn lượt dùng và ngày hết hạn.",
          "Create percentage or fixed-amount promo codes with minimum order rules and expiry."
        )}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {t("Tạo mã giảm giá", "Add Voucher")}
          </button>
        }
      />

      <AdminErrorBanner message={error} />
      <AdminSuccessBanner message={success} onClose={() => setSuccess(null)} />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <AdminLoading />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">{t("Mã Voucher", "Code")}</th>
                  <th className="px-4 py-3">{t("Mức giảm", "Discount")}</th>
                  <th className="px-4 py-3">{t("Đơn tối thiểu", "Min Order")}</th>
                  <th className="px-4 py-3 text-center">{t("Đã dùng / Giới hạn", "Usage")}</th>
                  <th className="px-4 py-3">{t("Hết hạn", "Expires")}</th>
                  <th className="px-4 py-3">{t("Trạng thái", "Status")}</th>
                  <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                          {v.code}
                        </span>
                        {v.isDemo && <DemoBadge />}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      {v.type === "PERCENT"
                        ? `${v.value}%`
                        : formatVND(v.value, locale)}
                      {v.maxDiscount && (
                        <p className="text-[11px] font-normal text-slate-400">
                          {t("Tối đa", "Max")}: {formatVND(v.maxDiscount, locale)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {formatVND(v.minOrderValue, locale)}
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs font-semibold">
                      {v.usedCount} / {v.usageLimit}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {v.expiresAt ? formatDate(v.expiresAt, locale) : t("Không giới hạn", "No expiry")}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={v.isActive ? "ACTIVE" : "INACTIVE"}
                        label={v.isActive ? t("Hoạt động", "Active") : t("Tạm tắt", "Disabled")}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(v)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingId
            ? t("Chỉnh sửa Voucher", "Edit Voucher")
            : t("Tạo Voucher mới", "Create Voucher")
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Mã code *", "Code *")}
              </label>
              <input
                required
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                placeholder="HTECH10"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Loại giảm giá", "Type")}
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as "PERCENT" | "FIXED",
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="PERCENT">{t("Phần trăm (%)", "Percent (%)")}</option>
                <option value="FIXED">{t("Số tiền cố định (VND)", "Fixed (VND)")}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {form.type === "PERCENT"
                  ? t("Giá trị (%) *", "Value (%) *")
                  : t("Số tiền giảm (VND) *", "Amount (VND) *")}
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Đơn tối thiểu (VND)", "Min Order (VND)")}
              </label>
              <input
                type="number"
                min={0}
                value={form.minOrderValue}
                onChange={(e) =>
                  setForm({ ...form, minOrderValue: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Giảm tối đa (VND)", "Max Discount (VND)")}
              </label>
              <input
                type="number"
                min={0}
                value={form.maxDiscount}
                onChange={(e) =>
                  setForm({ ...form, maxDiscount: e.target.value })
                }
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Giới hạn lượt dùng *", "Usage Limit *")}
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.usageLimit}
                onChange={(e) =>
                  setForm({ ...form, usageLimit: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("Ngày hết hạn (tùy chọn)", "Expires At (optional)")}
            </label>
            <input
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex gap-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 rounded"
              />
              {t("Đang kích hoạt", "Active")}
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDemo}
                onChange={(e) => setForm({ ...form, isDemo: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              {t("Dữ liệu Demo", "Demo Flag")}
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              {t("Hủy", "Cancel")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? t("Đang lưu...", "Saving...") : t("Lưu Voucher", "Save")}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
