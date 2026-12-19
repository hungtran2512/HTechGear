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
import { formatDate } from "@/lib/format";

interface AdminBlogPost {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  excerptVi: string;
  excerptEn: string;
  contentVi: string;
  contentEn: string;
  coverImage: string | null;
  category: string;
  isPublished: boolean;
  isDemo: boolean;
  createdAt: string;
}

const emptyForm = {
  slug: "",
  titleVi: "",
  titleEn: "",
  excerptVi: "",
  excerptEn: "",
  contentVi: "",
  contentEn: "",
  coverImage: "",
  category: "Guide",
  isPublished: true,
  isDemo: false,
};

export default function AdminBlogPage() {
  const { locale, t } = useAdmin();
  const [posts, setPosts] = useState<AdminBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/blog", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load blog posts");
      setPosts(json.posts ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load blog posts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (p: AdminBlogPost) => {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      titleVi: p.titleVi,
      titleEn: p.titleEn,
      excerptVi: p.excerptVi || "",
      excerptEn: p.excerptEn || "",
      contentVi: p.contentVi || "",
      contentEn: p.contentEn || "",
      coverImage: p.coverImage || "",
      category: p.category || "Guide",
      isPublished: p.isPublished,
      isDemo: p.isDemo,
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
        titleVi: form.titleVi.trim(),
        titleEn: form.titleEn.trim() || form.titleVi.trim(),
        excerptVi: form.excerptVi,
        excerptEn: form.excerptEn,
        contentVi: form.contentVi,
        contentEn: form.contentEn,
        coverImage: form.coverImage.trim() || null,
        category: form.category.trim() || "Guide",
        isPublished: form.isPublished,
        isDemo: form.isDemo,
      };
      const url = editingId ? `/api/admin/blog/${editingId}` : "/api/admin/blog";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save article");
      setModalOpen(false);
      setSuccess(
        editingId
          ? t("Đã cập nhật bài viết.", "Article updated.")
          : t("Đã đăng bài viết mới.", "Article created.")
      );
      loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: AdminBlogPost) => {
    if (!window.confirm(t(`Xóa bài viết "${p.titleVi}"?`, `Delete article "${p.titleEn}"?`))) {
      return;
    }
    setError(null);
    try {
      const res = await fetch(`/api/admin/blog/${p.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete article");
      setSuccess(t("Đã xóa bài viết.", "Article deleted."));
      loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete article");
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Quản lý Tin Công Nghệ (Blog)", "Tech Blog CMS")}
        subtitle={t(
          "Soạn thảo và quản lý bài viết đánh giá Gaming Gear, hướng dẫn build góc máy.",
          "Publish and manage bilingual gaming gear reviews and setup guides."
        )}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {t("Viết bài mới", "New Article")}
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
                  <th className="px-4 py-3">{t("Bài viết", "Article")}</th>
                  <th className="px-4 py-3">{t("Chuyên mục", "Category")}</th>
                  <th className="px-4 py-3">{t("Trạng thái", "Status")}</th>
                  <th className="px-4 py-3">{t("Ngày tạo", "Created")}</th>
                  <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {posts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {p.coverImage && (
                          <img
                            src={p.coverImage}
                            alt={p.titleVi}
                            className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate font-semibold text-slate-900 max-w-md">
                              {locale === "vi" ? p.titleVi : p.titleEn}
                            </p>
                            {p.isDemo && <DemoBadge />}
                          </div>
                          <p className="font-mono text-xs text-slate-400">
                            /{p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                      {p.category}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={p.isPublished ? "PUBLISHED" : "DRAFT"}
                        label={
                          p.isPublished
                            ? t("Đã xuất bản", "Published")
                            : t("Bản nháp", "Draft")
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatDate(p.createdAt, locale)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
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
            ? t("Chỉnh sửa bài viết", "Edit Article")
            : t("Tạo bài viết mới", "New Article")
        }
        maxWidth="max-w-3xl"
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
                {t("Chuyên mục", "Category")}
              </label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Guide, Review, Setup..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("Ảnh bìa (Cover Image URL)", "Cover Image URL")}
            </label>
            <input
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Tóm tắt (VI)", "Excerpt (VI)")}
              </label>
              <textarea
                rows={2}
                value={form.excerptVi}
                onChange={(e) => setForm({ ...form, excerptVi: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Tóm tắt (EN)", "Excerpt (EN)")}
              </label>
              <textarea
                rows={2}
                value={form.excerptEn}
                onChange={(e) => setForm({ ...form, excerptEn: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Nội dung (VI)", "Content (VI)")}
              </label>
              <textarea
                rows={5}
                value={form.contentVi}
                onChange={(e) => setForm({ ...form, contentVi: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Nội dung (EN)", "Content (EN)")}
              </label>
              <textarea
                rows={5}
                value={form.contentEn}
                onChange={(e) => setForm({ ...form, contentEn: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) =>
                  setForm({ ...form, isPublished: e.target.checked })
                }
                className="h-4 w-4 rounded"
              />
              {t("Xuất bản ngay", "Published")}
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
              {saving ? t("Đang lưu...", "Saving...") : t("Lưu bài viết", "Save Article")}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
