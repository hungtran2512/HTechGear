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
} from "@/components/admin/AdminUI";

interface AdminBrand {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  description: string | null;
  _count?: { products: number };
}

const emptyForm = {
  slug: "",
  name: "",
  logoUrl: "",
  description: "",
};

export default function AdminBrandsPage() {
  const { t } = useAdmin();
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadBrands = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/brands", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load brands");
      setBrands(json.brands ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load brands");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (b: AdminBrand) => {
    setEditingId(b.id);
    setForm({
      slug: b.slug,
      name: b.name,
      logoUrl: b.logoUrl ?? "",
      description: b.description ?? "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
        name: form.name.trim(),
        logoUrl: form.logoUrl.trim() || null,
        description: form.description.trim() || null,
      };
      const url = editingId
        ? `/api/admin/brands/${editingId}`
        : "/api/admin/brands";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save brand");
      setModalOpen(false);
      setSuccess(
        editingId
          ? t("Đã cập nhật thương hiệu.", "Brand updated.")
          : t("Đã tạo thương hiệu mới.", "Brand created.")
      );
      loadBrands();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save brand");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b: AdminBrand) => {
    if (!window.confirm(t(`Xóa thương hiệu "${b.name}"?`, `Delete brand "${b.name}"?`))) {
      return;
    }
    setError(null);
    try {
      const res = await fetch(`/api/admin/brands/${b.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete brand");
      setSuccess(t("Đã xóa thương hiệu.", "Brand deleted."));
      loadBrands();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete brand");
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Quản lý Thương hiệu", "Brands")}
        subtitle={t(
          "Danh sách các thương hiệu đối tác chính hãng tại HTechGear.",
          "Official gaming gear & tech hardware brands."
        )}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {t("Thêm thương hiệu", "Add Brand")}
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
                  <th className="px-4 py-3">{t("Thương hiệu", "Brand")}</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">{t("Mô tả", "Description")}</th>
                  <th className="px-4 py-3 text-center">{t("Sản phẩm", "Products")}</th>
                  <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {brands.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {b.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                      {b.slug}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 max-w-md truncate">
                      {b.description || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        {b._count?.products ?? 0}
                      </span>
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
            ? t("Chỉnh sửa thương hiệu", "Edit Brand")
            : t("Thêm thương hiệu mới", "Add Brand")
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("Tên thương hiệu *", "Brand Name *")}
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Slug
            </label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Logo URL
            </label>
            <input
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("Mô tả", "Description")}
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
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
              {saving ? t("Đang lưu...", "Saving...") : t("Lưu thương hiệu", "Save")}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
