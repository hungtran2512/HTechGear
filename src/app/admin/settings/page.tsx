"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  CreditCard,
  Database,
  Download,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Shield,
  Trash2,
  Truck,
  Upload,
  Users,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import {
  AdminErrorBanner,
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  AdminSuccessBanner,
  ModeBadge,
  PaginationBar,
} from "@/components/admin/AdminUI";
import { formatDate } from "@/lib/format";

type TabKey = "config" | "users" | "backup" | "audit";

interface IntegrationsState {
  payments: Array<{
    provider: string;
    mode: string;
    enabled: boolean;
    readyForActivation?: boolean;
  }>;
  shipping: Array<{ provider: string; mode: string }>;
  email: { mode: string; provider: string };
}

interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "ADMIN" | "STAFF" | "CUSTOMER";
  isDemo?: boolean;
  createdAt: string;
}

interface AuditLogRow {
  id: string;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown>;
  ipAddress: string | null;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const { user: currentUser, locale, t } = useAdmin();
  const [activeTab, setActiveTab] = useState<TabKey>("config");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Tab 1: Config
  const [configLoading, setConfigLoading] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);
  const [integrations, setIntegrations] = useState<IntegrationsState | null>(null);
  const [siteForm, setSiteForm] = useState({
    storeName: "HTechGear",
    hotline: "1900 8868",
    supportEmail: "support@htechgear.vn",
    addressVi: "123 Lê Lợi, Quận 1, TP. Hồ Chí Minh",
    addressEn: "123 Le Loi St, District 1, Ho Chi Minh City",
    freeShippingThreshold: "1500000",
    announcementVi: "Miễn phí vận chuyển toàn quốc cho đơn hàng từ 1.500.000₫",
    announcementEn: "Free nationwide shipping on orders over 1,500,000 VND",
  });

  // Tab 2: Users
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userForm, setUserForm] = useState({
    email: "",
    fullName: "",
    phone: "",
    role: "STAFF" as "ADMIN" | "STAFF",
    password: "",
  });
  const [savingUser, setSavingUser] = useState(false);

  // Tab 3: Backup
  const [backupFile, setBackupFile] = useState<File | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreResult, setRestoreResult] = useState<Record<string, number> | null>(
    null
  );

  // Tab 4: Audit Logs
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logPage, setLogPage] = useState(1);
  const [logTotalPages, setLogTotalPages] = useState(1);
  const [logTotal, setLogTotal] = useState(0);
  const [logAction, setLogAction] = useState("");
  const [logEntity, setLogEntity] = useState("");
  const [logActor, setLogActor] = useState("");

  const loadConfig = useCallback(async () => {
    setConfigLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load settings");
      setIntegrations(json.integrations ?? null);
      const s = (json.settings ?? {}) as Record<string, unknown>;
      setSiteForm((prev) => ({
        storeName: String(s.storeName ?? prev.storeName),
        hotline: String(s.hotline ?? prev.hotline),
        supportEmail: String(s.supportEmail ?? prev.supportEmail),
        addressVi: String(s.addressVi ?? prev.addressVi),
        addressEn: String(s.addressEn ?? prev.addressEn),
        freeShippingThreshold: String(
          s.freeShippingThreshold ?? prev.freeShippingThreshold
        ),
        announcementVi: String(s.announcementVi ?? prev.announcementVi),
        announcementEn: String(s.announcementEn ?? prev.announcementEn),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings");
    } finally {
      setConfigLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load users");
      setUsers(json.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const loadAuditLogs = useCallback(async () => {
    setLogsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(logPage));
      params.set("limit", "25");
      if (logAction.trim()) params.set("action", logAction.trim());
      if (logEntity.trim()) params.set("entityType", logEntity.trim());
      if (logActor.trim()) params.set("actorEmail", logActor.trim());

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load audit logs");
      setLogs(json.logs ?? []);
      setLogTotalPages(json.pagination?.totalPages ?? 1);
      setLogTotal(json.pagination?.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load audit logs");
    } finally {
      setLogsLoading(false);
    }
  }, [logPage, logAction, logEntity, logActor]);

  useEffect(() => {
    if (activeTab === "config") loadConfig();
    if (activeTab === "users") loadUsers();
    if (activeTab === "audit") loadAuditLogs();
  }, [activeTab, loadConfig, loadUsers, loadAuditLogs]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: {
            ...siteForm,
            freeShippingThreshold: Number(siteForm.freeShippingThreshold) || 1500000,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save settings");
      setSuccess(t("Đã lưu cấu hình website.", "Website settings saved."));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSavingConfig(false);
    }
  };

  const openCreateUser = () => {
    setEditingUserId(null);
    setUserForm({
      email: "",
      fullName: "",
      phone: "",
      role: "STAFF",
      password: "",
    });
    setUserModalOpen(true);
  };

  const openEditUser = (u: StaffUser) => {
    setEditingUserId(u.id);
    setUserForm({
      email: u.email,
      fullName: u.fullName,
      phone: u.phone ?? "",
      role: u.role === "ADMIN" ? "ADMIN" : "STAFF",
      password: "",
    });
    setUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUser(true);
    setError(null);
    setSuccess(null);
    try {
      if (editingUserId) {
        const res = await fetch("/api/admin/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingUserId,
            fullName: userForm.fullName.trim(),
            phone: userForm.phone.trim() || null,
            role: userForm.role,
            ...(userForm.password.trim() ? { password: userForm.password.trim() } : {}),
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to update user");
        setSuccess(t("Đã cập nhật tài khoản.", "Account updated."));
      } else {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: userForm.email.trim(),
            fullName: userForm.fullName.trim(),
            phone: userForm.phone.trim() || null,
            role: userForm.role,
            password: userForm.password,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to create user");
        setSuccess(t("Đã tạo tài khoản mới.", "Account created."));
      }
      setUserModalOpen(false);
      loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save account");
    } finally {
      setSavingUser(false);
    }
  };

  const handleDeleteUser = async (u: StaffUser) => {
    if (!window.confirm(t(`Xóa tài khoản ${u.email}?`, `Delete account ${u.email}?`))) {
      return;
    }
    setError(null);
    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(u.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete user");
      setSuccess(t("Đã xóa tài khoản.", "Account deleted."));
      loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user");
    }
  };

  const handleRestoreBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backupFile) return;
    if (
      !window.confirm(
        t(
          "Khôi phục từ file JSON backup sẽ cập nhật/ghi đè các bản ghi trùng ID. Tiếp tục?",
          "Restoring from JSON backup will upsert matching records. Continue?"
        )
      )
    ) {
      return;
    }
    setRestoring(true);
    setError(null);
    setSuccess(null);
    setRestoreResult(null);
    try {
      const text = await backupFile.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Restore failed");
      setRestoreResult(json.restored ?? {});
      setSuccess(t("Khôi phục dữ liệu thành công!", "Backup restored successfully!"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid backup JSON or restore failed");
    } finally {
      setRestoring(false);
    }
  };

  const tabs: Array<{
    key: TabKey;
    labelVi: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "config", labelVi: "Website & API Config", labelEn: "Website & API Config", icon: Settings },
    { key: "users", labelVi: "Tài khoản Admin / Staff", labelEn: "Staff & Admin Users", icon: Users },
    { key: "backup", labelVi: "Sao lưu & Khôi phục", labelEn: "Backup & Restore", icon: Database },
    { key: "audit", labelVi: "Nhật ký Audit Logs", labelEn: "Audit Logs", icon: Activity },
  ];

  return (
    <div>
      <AdminPageHeader
        title={t("Trung tâm Cài đặt & Hệ thống", "System Settings & Control Center")}
        subtitle={t(
          "Quản trị cấu hình cửa hàng, trạng thái tích hợp API, phân quyền nhân sự, sao lưu JSON và nhật ký hoạt động.",
          "Manage store config, live/sandbox API statuses, staff accounts, JSON backups, and audit trails."
        )}
      />

      <AdminErrorBanner message={error} />
      <AdminSuccessBanner message={success} onClose={() => setSuccess(null)} />

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tb) => {
          const Icon = tb.icon;
          const active = activeTab === tb.key;
          return (
            <button
              key={tb.key}
              type="button"
              onClick={() => {
                setError(null);
                setSuccess(null);
                setActiveTab(tb.key);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-slate-900 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {locale === "vi" ? tb.labelVi : tb.labelEn}
            </button>
          );
        })}
      </div>

      {/* TAB 1: WEBSITE & API CONFIG */}
      {activeTab === "config" && (
        <div className="space-y-6">
          {configLoading ? (
            <AdminLoading />
          ) : (
            <>
              {/* Live vs Sandbox Integration Status */}
              {integrations && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  {/* Payments */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                      <CreditCard className="h-4 w-4 text-cyan-600" />
                      {t("Cổng Thanh toán", "Payment Gateways")}
                    </h3>
                    <div className="space-y-2">
                      {integrations.payments.map((p) => (
                        <div
                          key={p.provider}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-slate-800">
                            {p.provider}
                          </span>
                          <ModeBadge mode={p.mode} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Truck className="h-4 w-4 text-indigo-600" />
                      {t("Đơn vị Vận chuyển", "Shipping Carriers")}
                    </h3>
                    <div className="space-y-2">
                      {integrations.shipping.map((s) => (
                        <div
                          key={s.provider}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-slate-800">
                            {s.provider}
                          </span>
                          <ModeBadge mode={s.mode} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Mail className="h-4 w-4 text-emerald-600" />
                      {t("Dịch vụ Email", "Transactional Email")}
                    </h3>
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {integrations.email.provider}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {integrations.email.mode === "LIVE"
                            ? "RESEND_API_KEY configured"
                            : "Sandbox log fallback"}
                        </p>
                      </div>
                      <ModeBadge mode={integrations.email.mode} />
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      {t(
                        "Các khóa API bí mật được cấu hình an toàn qua biến môi trường (.env) và không lưu trong database.",
                        "API secrets are securely configured via server environment variables (.env) and never stored in the database."
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* Site Content Settings Form */}
              <form
                onSubmit={handleSaveConfig}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <h3 className="mb-4 text-base font-bold text-slate-900">
                  {t("Thông tin Cửa hàng & Nội dung Website", "Storefront Content & Settings")}
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t("Tên thương hiệu", "Store Name")}
                    </label>
                    <input
                      value={siteForm.storeName}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, storeName: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Hotline
                    </label>
                    <input
                      value={siteForm.hotline}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, hotline: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t("Email hỗ trợ", "Support Email")}
                    </label>
                    <input
                      value={siteForm.supportEmail}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          supportEmail: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t("Ngưỡng miễn phí vận chuyển (VND)", "Free Shipping Threshold (VND)")}
                    </label>
                    <input
                      type="number"
                      value={siteForm.freeShippingThreshold}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          freeShippingThreshold: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t("Địa chỉ (VI)", "Address (VI)")}
                    </label>
                    <input
                      value={siteForm.addressVi}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, addressVi: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t("Địa chỉ (EN)", "Address (EN)")}
                    </label>
                    <input
                      value={siteForm.addressEn}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, addressEn: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t("Thông báo thanh trên cùng (VI)", "Top Announcement (VI)")}
                    </label>
                    <input
                      value={siteForm.announcementVi}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          announcementVi: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t("Thông báo thanh trên cùng (EN)", "Top Announcement (EN)")}
                    </label>
                    <input
                      value={siteForm.announcementEn}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          announcementEn: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {savingConfig
                      ? t("Đang lưu...", "Saving...")
                      : t("Lưu cấu hình", "Save Settings")}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}

      {/* TAB 2: STAFF & ADMIN USERS */}
      {activeTab === "users" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              {t(
                "Quản lý tài khoản Quản trị viên (ADMIN) và Nhân viên vận hành (STAFF).",
                "Manage Administrator (ADMIN) and Operations Staff (STAFF) accounts."
              )}
            </p>
            <button
              type="button"
              onClick={openCreateUser}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              {t("Tạo tài khoản", "Add Staff / Admin")}
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {usersLoading ? (
              <AdminLoading />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">{t("Họ và tên", "Full Name")}</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">{t("Vai trò", "Role")}</th>
                      <th className="px-4 py-3">{t("Ngày tạo", "Created")}</th>
                      <th className="px-4 py-3 text-right">{t("Thao tác", "Actions")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {u.fullName}
                          {u.id === currentUser?.id && (
                            <span className="ml-2 rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-bold text-cyan-700">
                              {t("Bạn", "You")}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          <p>{u.email}</p>
                          <p className="text-slate-400">{u.phone || ""}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              u.role === "ADMIN"
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            <Shield className="h-3 w-3" />
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {formatDate(u.createdAt, locale)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => openEditUser(u)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={u.id === currentUser?.id}
                              onClick={() => handleDeleteUser(u)}
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-30"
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
        </div>
      )}

      {/* TAB 3: BACKUP & RESTORE */}
      {activeTab === "backup" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Download className="h-5 w-5 text-cyan-600" />
              {t("Xuất bản sao lưu JSON", "Export JSON Backup")}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {t(
                "Tải về toàn bộ dữ liệu danh mục, thương hiệu, sản phẩm, voucher, banner, bài viết và cấu hình website dưới định dạng JSON (không bao gồm mật khẩu và khóa bí mật).",
                "Download categories, brands, products, vouchers, banners, blog posts, and site settings as a versioned JSON snapshot (excludes passwords and secrets)."
              )}
            </p>
            <div className="mt-5">
              <a
                href="/api/admin/backup?download=1"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                {t("Tải file Backup (.json)", "Download JSON Backup")}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Upload className="h-5 w-5 text-indigo-600" />
              {t("Khôi phục từ file Backup JSON", "Restore from JSON Backup")}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {t(
                "Tải lên tệp JSON đã xuất từ HTechGear để khôi phục dữ liệu an toàn.",
                "Upload a previously exported HTechGear JSON backup file to restore records."
              )}
            </p>
            <form onSubmit={handleRestoreBackup} className="mt-4 space-y-4">
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => setBackupFile(e.target.files?.[0] ?? null)}
                className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
              />
              <button
                type="submit"
                disabled={!backupFile || restoring}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {restoring
                  ? t("Đang khôi phục...", "Restoring...")
                  : t("Khôi phục dữ liệu", "Restore Backup")}
              </button>
            </form>

            {restoreResult && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                <p className="font-bold">
                  {t("Số bản ghi đã khôi phục:", "Restored counts:")}
                </p>
                <pre className="mt-1 overflow-x-auto font-mono text-[11px]">
                  {JSON.stringify(restoreResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS */}
      {activeTab === "audit" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
            <input
              type="text"
              value={logAction}
              onChange={(e) => {
                setLogPage(1);
                setLogAction(e.target.value);
              }}
              placeholder={t("Lọc hành động (VD: ORDER, PRODUCT)...", "Filter action...")}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={logEntity}
              onChange={(e) => {
                setLogPage(1);
                setLogEntity(e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
            >
              <option value="">{t("Tất cả đối tượng", "All entities")}</option>
              <option value="Order">Order</option>
              <option value="Shipment">Shipment</option>
              <option value="Product">Product</option>
              <option value="Category">Category</option>
              <option value="Brand">Brand</option>
              <option value="Voucher">Voucher</option>
              <option value="BlogPost">BlogPost</option>
              <option value="Banner">Banner</option>
              <option value="User">User</option>
              <option value="SiteSetting">SiteSetting</option>
              <option value="Backup">Backup</option>
            </select>
            <input
              type="text"
              value={logActor}
              onChange={(e) => {
                setLogPage(1);
                setLogActor(e.target.value);
              }}
              placeholder={t("Lọc email người thực hiện...", "Filter actor email...")}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={loadAuditLogs}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${logsLoading ? "animate-spin" : ""}`} />
              {t("Làm mới", "Refresh")}
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {logsLoading ? (
              <AdminLoading />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">{t("Thời gian", "Time")}</th>
                      <th className="px-4 py-3">{t("Người thực hiện", "Actor")}</th>
                      <th className="px-4 py-3">{t("Hành động", "Action")}</th>
                      <th className="px-4 py-3">{t("Đối tượng", "Entity")}</th>
                      <th className="px-4 py-3">{t("Chi tiết", "Details")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          {t("Chưa có nhật ký nào", "No audit logs found")}
                        </td>
                      </tr>
                    ) : (
                      logs.map((l) => (
                        <tr key={l.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                            {formatDate(l.createdAt, locale)}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-800">
                              {l.actorEmail || "system"}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {l.actorRole || "—"} {l.ipAddress ? `· ${l.ipAddress}` : ""}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800">
                              {l.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-700">
                            {l.entityType}
                            {l.entityId && (
                              <p className="font-mono text-[10px] text-slate-400">
                                {l.entityId.slice(0, 12)}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 max-w-md">
                            <code className="block truncate rounded bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-600">
                              {JSON.stringify(l.details)}
                            </code>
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
            page={logPage}
            totalPages={logTotalPages}
            total={logTotal}
            onPageChange={setLogPage}
          />
        </div>
      )}

      {/* User Create / Edit Modal */}
      <AdminModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title={
          editingUserId
            ? t("Chỉnh sửa tài khoản", "Edit Staff / Admin Account")
            : t("Tạo tài khoản Quản trị / Nhân viên", "Create Staff / Admin Account")
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email *
            </label>
            <input
              type="email"
              required
              disabled={Boolean(editingUserId)}
              value={userForm.email}
              onChange={(e) =>
                setUserForm({ ...userForm, email: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {t("Họ và tên *", "Full Name *")}
            </label>
            <input
              required
              value={userForm.fullName}
              onChange={(e) =>
                setUserForm({ ...userForm, fullName: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Số điện thoại", "Phone")}
              </label>
              <input
                value={userForm.phone}
                onChange={(e) =>
                  setUserForm({ ...userForm, phone: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("Vai trò *", "Role *")}
              </label>
              <select
                value={userForm.role}
                onChange={(e) =>
                  setUserForm({
                    ...userForm,
                    role: e.target.value as "ADMIN" | "STAFF",
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="STAFF">STAFF</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {editingUserId
                ? t("Mật khẩu mới (để trống nếu giữ nguyên)", "New Password (leave blank to keep)")
                : t("Mật khẩu (tối thiểu 6 ký tự) *", "Password (min 6 chars) *")}
            </label>
            <input
              type="password"
              required={!editingUserId}
              minLength={6}
              value={userForm.password}
              onChange={(e) =>
                setUserForm({ ...userForm, password: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setUserModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              {t("Hủy", "Cancel")}
            </button>
            <button
              type="submit"
              disabled={savingUser}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {savingUser ? t("Đang lưu...", "Saving...") : t("Lưu tài khoản", "Save")}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
