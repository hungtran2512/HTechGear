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
  StatusBadge,
} from "@/components/admin/AdminUI";

interface AdminBanner {
  id: string;
  titleVi: string;
  titleEn: string;
  subtitleVi: string | null;
  subtitleEn: string | null;
  ctaTextVi: string | null;
  ctaTextEn: string | null;
  ctaLink: string;
  imageUrl: string;
  position: "HERO" | "PROMO_1" | "PROMO_2";
  sortOrder: number;
  isActive: boolean;
}

const emptyForm = {
  titleVi: "",
  titleEn: "",
  subtitleVi: "",
  subtitleEn: "",
  ctaTextVi: "Mua ngay",
  ctaTextEn: "Shop now",
  ctaLink: "/products",
  imageUrl: "",
  position: "HERO" as "HERO" | "PROMO_1" | "PROMO_2",
  sortOrder: "0",
  isActive: true,
};

export default function AdminBannersPage() {
  const { locale, t } = useAdmin();
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/banners", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load banners");
      setBanners(json.banners ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load banners");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBanners();
  }, [loadBanners]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (b: AdminBanner) => {
    setEditingId(b.id);
    setForm({
      titleVi: b.titleVi,
      titleEn: b.titleEn,
      subtitleVi: b.subtitleVi ?? "",
      subtitleEn: b.subtitleEn ?? "",
      ctaTextVi: b.ctaTextVi ?? "",
      ctaTextEn: b.ctaTextEn ?? "",
      ctaLink: b.ctaLink || "/products",
      imageUrl: b.imageUrl,
      position: b.position,
      sortOrder: String(b.sortOrder ?? 0),
      isActive: b.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        titleVi: form.titleVi.trim(),
        titleEn: form.titleEn.trim() || form.titleVi.trim(),
        subtitleVi: form.subtitleVi.trim() || null,
        subtitleEn: form.subtitleEn.trim() || null,
        ctaTextVi: form.ctaTextVi.trim() || null,
        ctaTextEn: form.ctaTextEn.trim() || null,
        ctaLink: form.ctaLink.trim() || "/products",
        imageUrl: form.imageUrl.trim(),
        position: form.position,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };
      const url = editingId
        ? `/api/admin/banners/${editingId}`
        : "/api/admin/banners";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save banner");
      setModalOpen(false);
      setSuccess(
        editingId
          ? t("Đã cập nhật banner.", "Banner updated.")
          : t("Đã thêm banner mới.", "Banner created.")
      );
      loadBanners();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save banner");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b: AdminBanner) => {
    if (!window.confirm(t(`Xóa banner "${b.titleVi}"?`, `Delete banner "${b.titleEn}"?`))) {
      return;
    }
    setError(null);
    try {
      const res = await fetch(`/api/admin/banners/${b.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete banner");
      setSuccess(t("Đã xóa banner.", "Banner deleted."));
      loadBanners();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete banner");
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Quản lý Banner Trang chủ", "Homepage Banners")}
        subtitle={t(
          "Cấu hình Hero Banner và các khối khuyến mãi hiển thị trên Storefront.",
          "Configure Hero sliders and promotional banners for the storefront."
        )}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {t("Thêm Banner", "Add Banner")}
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
                  <th className="px-4 py-3">{t("Banner", "Banner")}</th>
                  <th className="px-4 py-3">{t("Vị trí", "Position")}</th>
                  <th className="px-4 py-3">{t("Liên kết CTA", "CTA Link")}</th>
                  <th className="px-4 py-3 text-center">{t("Thứ tự", "Order")}</th>
                  <th className="px-4 py-3">{t("Trạng thái", "Status")}</th>
                  <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {banners.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.imageUrl}
                          alt={b.titleVi}
                          className="h-12 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">
                            {locale === "vi" ? b.titleVi : b.titleEn}
                          </p>
                          <p className="text-xs text-slate-400">
                            {locale === "vi" ? b.subtitleVi : b.subtitleEn}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                        {b.position}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-cyan-700">
                      {b.ctaLink}
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs font-semibold">
                      {b.sortOrder}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={b.isActive ? "ACTIVE" : "INACTIVE"}
                        label={b.isActive ? t("Hiển thị", "Active") : t("Ẩn", "Hidden")}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b)}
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
            ? t("Chỉnh sửa Banner", "Edit Banner")
            : t("Thêm Banner mới", "Add Banner")
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Tiêu đề (VI) *", "Title (VI) *")}
              </label>
              <input
                required
                value={form.titleVi}
                onChange={(e) => setForm({ ...form, titleVi: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Tiêu đề (EN) *", "Title (EN) *")}
              </label>
              <input
                required
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Phụ đề (VI)", "Subtitle (VI)")}
              </label>
              <input
                value={form.subtitleVi}
                onChange={(e) =>
                  setForm({ ...form, subtitleVi: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Phụ đề (EN)", "Subtitle (EN)")}
              </label>
              <input
                value={form.subtitleEn}
                onChange={(e) =>
                  setForm({ ...form, subtitleEn: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Nút CTA (VI)", "CTA Text (VI)")}
              </label>
              <input
                value={form.ctaTextVi}
                onChange={(e) => setForm({ ...form, ctaTextVi: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Nút CTA (EN)", "CTA Text (EN)")}
              </label>
              <input
                value={form.ctaTextEn}
                onChange={(e) => setForm({ ...form, ctaTextEn: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Đường dẫn CTA", "CTA Link")}
              </label>
              <input
                value={form.ctaLink}
                onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t("Vị trí", "Position")}
                </label>
                <select
                  value={form.position}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      position: e.target.value as "HERO" | "PROMO_1" | "PROMO_2",
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="HERO">HERO</option>
                  <option value="PROMO_1">PROMO_1</option>
                  <option value="PROMO_2">PROMO_2</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t("Thứ tự", "Order")}
                </label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("Image URL *", "Image URL *")}
            </label>
            <input
              required
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded"
            />
            {t("Hiển thị Banner", "Active")}
          </label>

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
              {saving ? t("Đang lưu...", "Saving...") : t("Lưu Banner", "Save")}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
