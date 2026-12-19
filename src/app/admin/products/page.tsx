"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  AdminSuccessBanner,
  DemoBadge,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminUI";
import { formatVND } from "@/lib/format";

interface CategoryOpt {
  id: string;
  nameVi: string;
  nameEn: string;
  slug: string;
}

interface BrandOpt {
  id: string;
  name: string;
  slug: string;
}

interface AdminProduct {
  id: string;
  sku: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  brandId: string;
  categoryId: string;
  brand?: BrandOpt;
  category?: CategoryOpt;
  price: number;
  salePrice: number | null;
  stock: number;
  images: string[];
  specs: Record<string, string>;
  descriptionVi: string;
  descriptionEn: string;
  isFeatured: boolean;
  isNew: boolean;
  isPromo: boolean;
  isActive: boolean;
  isDemo: boolean;
}

interface ImportReport {
  summary: {
    totalRows: number;
    created: number;
    updated: number;
    failed: number;
  };
  errors: Array<{ row: number; sku?: string; error: string }>;
}

const emptyForm = {
  sku: "",
  slug: "",
  nameVi: "",
  nameEn: "",
  brandId: "",
  categoryId: "",
  price: "0",
  salePrice: "",
  stock: "10",
  imagesText: "",
  specsText: "{}",
  descriptionVi: "",
  descriptionEn: "",
  isFeatured: false,
  isNew: false,
  isPromo: false,
  isActive: true,
  isDemo: false,
};

export default function AdminProductsPage() {
  const { locale, t } = useAdmin();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<CategoryOpt[]>([]);
  const [brands, setBrands] = useState<BrandOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [demoFilter, setDemoFilter] = useState("all");

  // CRUD Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Import Modal
  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);

  const loadMeta = useCallback(async () => {
    try {
      const [catRes, brandRes] = await Promise.all([
        fetch("/api/admin/categories", { cache: "no-store" }),
        fetch("/api/admin/brands", { cache: "no-store" }),
      ]);
      const catJson = await catRes.json();
      const brandJson = await brandRes.json();
      if (catRes.ok) setCategories(catJson.categories ?? []);
      if (brandRes.ok) setBrands(brandJson.brands ?? []);
    } catch {
      // ignore
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (q.trim()) params.set("q", q.trim());
      if (categoryFilter) params.set("categoryId", categoryFilter);
      if (brandFilter) params.set("brandId", brandFilter);
      if (demoFilter !== "all") params.set("demo", demoFilter);

      const res = await fetch(`/api/admin/products?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load products");
      setProducts(json.products ?? []);
      setTotalPages(json.pagination?.totalPages ?? 1);
      setTotal(json.pagination?.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [page, q, categoryFilter, brandFilter, demoFilter]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
      brandId: brands[0]?.id ?? "",
    });
    setModalOpen(true);
  };

  const openEdit = (p: AdminProduct) => {
    setEditingId(p.id);
    setForm({
      sku: p.sku,
      slug: p.slug,
      nameVi: p.nameVi,
      nameEn: p.nameEn,
      brandId: p.brandId,
      categoryId: p.categoryId,
      price: String(p.price),
      salePrice: p.salePrice ? String(p.salePrice) : "",
      stock: String(p.stock),
      imagesText: (p.images ?? []).join("\n"),
      specsText: JSON.stringify(p.specs ?? {}, null, 2),
      descriptionVi: p.descriptionVi || "",
      descriptionEn: p.descriptionEn || "",
      isFeatured: p.isFeatured,
      isNew: p.isNew,
      isPromo: p.isPromo,
      isActive: p.isActive,
      isDemo: p.isDemo,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    let parsedSpecs: Record<string, string> = {};
    try {
      const raw = JSON.parse(form.specsText || "{}");
      if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        for (const [k, v] of Object.entries(raw)) {
          parsedSpecs[k] = String(v);
        }
      }
    } catch {
      setError(
        t("Thông số kỹ thuật (specs) phải là JSON hợp lệ.", "Specs must be valid JSON.")
      );
      setSaving(false);
      return;
    }

    const images = form.imagesText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      sku: form.sku.trim(),
      ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      nameVi: form.nameVi.trim(),
      nameEn: form.nameEn.trim() || form.nameVi.trim(),
      brandId: form.brandId,
      categoryId: form.categoryId,
      price: Math.max(0, Math.round(Number(form.price) || 0)),
      salePrice:
        form.salePrice.trim() !== "" && Number(form.salePrice) > 0
          ? Math.round(Number(form.salePrice))
          : null,
      stock: Math.max(0, Math.round(Number(form.stock) || 0)),
      images,
      specs: parsedSpecs,
      descriptionVi: form.descriptionVi,
      descriptionEn: form.descriptionEn,
      isFeatured: form.isFeatured,
      isNew: form.isNew,
      isPromo: form.isPromo,
      isActive: form.isActive,
      isDemo: form.isDemo,
    };

    try {
      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save product");

      setModalOpen(false);
      setSuccess(
        editingId
          ? t("Đã cập nhật sản phẩm.", "Product updated.")
          : t("Đã tạo sản phẩm mới.", "Product created.")
      );
      loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: AdminProduct) => {
    if (
      !window.confirm(
        t(`Xóa sản phẩm "${p.nameVi}" (${p.sku})?`, `Delete product "${p.nameEn}" (${p.sku})?`)
      )
    ) {
      return;
    }
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete product");
      setSuccess(t("Đã xóa sản phẩm.", "Product deleted."));
      loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product");
    }
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) return;
    setImporting(true);
    setError(null);
    setImportReport(null);
    try {
      const fd = new FormData();
      fd.append("file", importFile);
      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");
      setImportReport(json);
      loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("Quản lý Sản phẩm", "Product Catalog")}
        subtitle={t(
          "Thêm, sửa, xóa sản phẩm hoặc nhập hàng loạt từ file Excel (.xlsx) / CSV.",
          "Manage products, pricing, inventory, or bulk import via Excel (.xlsx) / CSV."
        )}
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setImportFile(null);
                setImportReport(null);
                setImportOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              <FileSpreadsheet className="h-4 w-4" />
              {t("Nhập Excel / CSV", "Bulk Import Excel/CSV")}
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              {t("Thêm sản phẩm", "Add Product")}
            </button>
          </>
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
            placeholder={t("Tìm tên sản phẩm, SKU, slug...", "Search name, SKU, slug...")}
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setPage(1);
            setCategoryFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả danh mục", "All categories")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {locale === "vi" ? c.nameVi : c.nameEn}
            </option>
          ))}
        </select>

        <select
          value={brandFilter}
          onChange={(e) => {
            setPage(1);
            setBrandFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="">{t("Tất cả thương hiệu", "All brands")}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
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
          <option value="exclude">{t("Chỉ SP thật", "Real only")}</option>
          <option value="only">{t("Chỉ SP Demo", "Demo only")}</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <AdminLoading />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">{t("Sản phẩm", "Product")}</th>
                  <th className="px-4 py-3">{t("Danh mục / Hãng", "Category / Brand")}</th>
                  <th className="px-4 py-3 text-right">{t("Giá bán", "Price")}</th>
                  <th className="px-4 py-3 text-center">{t("Tồn kho", "Stock")}</th>
                  <th className="px-4 py-3">{t("Nhãn & Trạng thái", "Flags & Status")}</th>
                  <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      {t("Không tìm thấy sản phẩm nào", "No products found")}
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {p.images?.[0] ? (
                            <img
                              src={p.images[0]}
                              alt={p.nameVi}
                              className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-400">
                              IMG
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate font-semibold text-slate-900 max-w-xs">
                                {locale === "vi" ? p.nameVi : p.nameEn}
                              </p>
                              {p.isDemo && <DemoBadge />}
                            </div>
                            <p className="font-mono text-xs text-slate-400">
                              {p.sku} · /{p.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-medium text-slate-800">
                          {locale === "vi"
                            ? p.category?.nameVi
                            : p.category?.nameEn}
                        </p>
                        <p className="text-slate-400">{p.brand?.name}</p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {p.salePrice ? (
                          <div>
                            <p className="font-bold text-cyan-700">
                              {formatVND(p.salePrice, locale)}
                            </p>
                            <p className="text-xs text-slate-400 line-through">
                              {formatVND(p.price, locale)}
                            </p>
                          </div>
                        ) : (
                          <p className="font-bold text-slate-900">
                            {formatVND(p.price, locale)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-bold ${
                            p.stock <= 5
                              ? "bg-rose-50 text-rose-700"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <StatusBadge
                            status={p.isActive ? "ACTIVE" : "INACTIVE"}
                            label={p.isActive ? t("Đang bán", "Active") : t("Ẩn", "Hidden")}
                          />
                          {p.isFeatured && (
                            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                              Featured
                            </span>
                          )}
                          {p.isNew && (
                            <span className="rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-bold text-cyan-700">
                              New
                            </span>
                          )}
                          {p.isPromo && (
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                              Promo
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            title={t("Sửa", "Edit")}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title={t("Xóa", "Delete")}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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

      {/* Product Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingId
            ? t("Chỉnh sửa sản phẩm", "Edit Product")
            : t("Thêm sản phẩm mới", "Add New Product")
        }
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Tên tiếng Việt *", "Name (VI) *")}
              </label>
              <input
                required
                value={form.nameVi}
                onChange={(e) => setForm({ ...form, nameVi: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Tên tiếng Anh *", "Name (EN) *")}
              </label>
              <input
                required
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                SKU *
              </label>
              <input
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="HTG-KEY-001"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Slug ({t("tự tạo nếu để trống", "auto if blank")})
              </label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Danh mục *", "Category *")}
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- {t("Chọn danh mục", "Select")} --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameVi} / {c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Thương hiệu *", "Brand *")}
              </label>
              <select
                required
                value={form.brandId}
                onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- {t("Chọn thương hiệu", "Select")} --</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Giá gốc (VND) *", "Price (VND) *")}
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t("Giá KM (VND)", "Sale Price")}
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.salePrice}
                  onChange={(e) =>
                    setForm({ ...form, salePrice: e.target.value })
                  }
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t("Tồn kho *", "Stock *")}
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("URL hình ảnh (mỗi dòng 1 URL)", "Image URLs (one per line)")}
            </label>
            <textarea
              rows={2}
              value={form.imagesText}
              onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Mô tả tiếng Việt", "Description (VI)")}
              </label>
              <textarea
                rows={3}
                value={form.descriptionVi}
                onChange={(e) =>
                  setForm({ ...form, descriptionVi: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Mô tả tiếng Anh", "Description (EN)")}
              </label>
              <textarea
                rows={3}
                value={form.descriptionEn}
                onChange={(e) =>
                  setForm({ ...form, descriptionEn: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("Thông số kỹ thuật (JSON)", "Technical Specs (JSON)")}
            </label>
            <textarea
              rows={3}
              value={form.specsText}
              onChange={(e) => setForm({ ...form, specsText: e.target.value })}
              placeholder='{"Switch": "Gateron Pro", "Connection": "Tri-mode"}'
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700">
            {[
              { key: "isActive", label: t("Đang bán (Active)", "Active") },
              { key: "isFeatured", label: t("Nổi bật (Featured)", "Featured") },
              { key: "isNew", label: t("Hàng mới (New)", "New") },
              { key: "isPromo", label: t("Khuyến mãi (Promo)", "Promo") },
              { key: "isDemo", label: t("Dữ liệu Demo", "Demo Flag") },
            ].map((flag) => (
              <label key={flag.key} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form[flag.key as keyof typeof form])}
                  onChange={(e) =>
                    setForm({ ...form, [flag.key]: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-cyan-600"
                />
                {flag.label}
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {t("Hủy", "Cancel")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? t("Đang lưu...", "Saving...") : t("Lưu sản phẩm", "Save Product")}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Bulk Import Excel / CSV Modal */}
      <AdminModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={t("Nhập sản phẩm từ Excel / CSV", "Bulk Import Products (Excel / CSV)")}
        subtitle={t(
          "Hỗ trợ tệp .xlsx, .xls và .csv. Sản phẩm trùng SKU sẽ được tự động cập nhật.",
          "Supports .xlsx, .xls, and .csv files. Existing SKUs are automatically updated."
        )}
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs text-slate-600">
              <p className="font-semibold text-slate-900">
                {t("Bước 1: Tải file mẫu CSV chuẩn", "Step 1: Download CSV Template")}
              </p>
              <p className="mt-0.5">
                sku, nameVi, nameEn, brandSlug, categorySlug, price, salePrice, stock, images...
              </p>
            </div>
            <a
              href="/api/admin/products/import"
              download="htechgear-products-template.csv"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Download className="h-4 w-4 text-cyan-600" />
              {t("Tải file mẫu CSV", "Download CSV Template")}
            </a>
          </div>

          <form onSubmit={handleImportSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t("Bước 2: Chọn tệp Excel (.xlsx) hoặc CSV (.csv)", "Step 2: Choose .xlsx or .csv file")}
              </label>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
                className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                {t("Đóng", "Close")}
              </button>
              <button
                type="submit"
                disabled={!importFile || importing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {importing ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {importing ? t("Đang nhập...", "Importing...") : t("Bắt đầu nhập", "Start Import")}
              </button>
            </div>
          </form>

          {importReport && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                {t("Kết quả nhập dữ liệu", "Import Results")}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div className="rounded-lg bg-white p-2.5 text-center border border-slate-200">
                  <p className="text-slate-500">{t("Tổng dòng", "Total")}</p>
                  <p className="text-base font-bold text-slate-900">
                    {importReport.summary.totalRows}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center border border-emerald-200">
                  <p className="text-emerald-600">{t("Tạo mới", "Created")}</p>
                  <p className="text-base font-bold text-emerald-700">
                    {importReport.summary.created}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center border border-sky-200">
                  <p className="text-sky-600">{t("Cập nhật", "Updated")}</p>
                  <p className="text-base font-bold text-sky-700">
                    {importReport.summary.updated}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center border border-rose-200">
                  <p className="text-rose-600">{t("Lỗi", "Failed")}</p>
                  <p className="text-base font-bold text-rose-700">
                    {importReport.summary.failed}
                  </p>
                </div>
              </div>

              {importReport.errors.length > 0 && (
                <div className="mt-3 max-h-40 overflow-y-auto rounded-lg border border-rose-200 bg-white p-2.5 text-xs">
                  <p className="mb-1.5 font-semibold text-rose-700">
                    {t("Chi tiết dòng lỗi:", "Row errors:")}
                  </p>
                  <ul className="space-y-1 text-rose-600">
                    {importReport.errors.map((e, i) => (
                      <li key={i}>
                        Row {e.row} {e.sku ? `(${e.sku})` : ""}: {e.error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </AdminModal>
    </div>
  );
}
