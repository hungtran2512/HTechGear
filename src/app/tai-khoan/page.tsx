"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  MapPin,
  Package,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";
import { formatDate, formatVND } from "@/lib/format";

interface AddressItem {
  id: string;
  recipientName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  isDefault: boolean;
}

interface OrderRecord {
  id: string;
  orderCode: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  shippingProvider: string;
  trackingCode: string | null;
  shippingStatus: string;
  total: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    sku: string;
    price: number;
    quantity: number;
    imageUrl?: string | null;
  }>;
}

export default function AccountDashboardPage() {
  const router = useRouter();
  const { locale, t, user, authLoading, refreshUser, logout, showToast } =
    useApp();

  const [tab, setTab] = useState<"orders" | "profile" | "addresses">("orders");

  // Profile form
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Addresses
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    recipientName: "",
    phone: "",
    province: "TP. Hồ Chí Minh",
    district: "",
    ward: "",
    street: "",
    isDefault: false,
  });

  // Orders
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  const loadAccountData = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const [addrRes, ordRes] = await Promise.all([
        fetch("/api/account/addresses"),
        fetch("/api/orders?limit=20"),
      ]);
      if (addrRes.ok) {
        const d = await addrRes.json();
        setAddresses(d.addresses || []);
      }
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
    } catch {
      // ignore
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({
        ...prev,
        fullName: user.fullName || "",
        phone: user.phone || "",
      }));
      void loadAccountData();
    }
  }, [user, loadAccountData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: profileForm.fullName,
        phone: profileForm.phone || null,
      };
      if (profileForm.newPassword) {
        payload.currentPassword = profileForm.currentPassword;
        payload.newPassword = profileForm.newPassword;
      }
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t.common.error, "error");
        return;
      }
      await refreshUser();
      setProfileForm((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
      }));
      showToast(
        locale === "vi" ? "Đã cập nhật thông tin tài khoản." : "Profile updated.",
        "success"
      );
    } catch {
      showToast(t.common.error, "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addrForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t.common.error, "error");
        return;
      }
      setShowAddrForm(false);
      setAddrForm({
        recipientName: "",
        phone: "",
        province: "TP. Hồ Chí Minh",
        district: "",
        ward: "",
        street: "",
        isDefault: false,
      });
      await loadAccountData();
      showToast(
        locale === "vi" ? "Đã thêm địa chỉ mới." : "Address saved.",
        "success"
      );
    } catch {
      showToast(t.common.error, "error");
    }
  };

  const handleSetDefaultAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    if (res.ok) {
      await loadAccountData();
      showToast(
        locale === "vi" ? "Đã đặt địa chỉ mặc định." : "Default address updated.",
        "success"
      );
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadAccountData();
      showToast(
        locale === "vi" ? "Đã xóa địa chỉ." : "Address deleted.",
        "info"
      );
    }
  };

  if (authLoading) {
    return (
      <StoreShell>
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">
          {t.common.loading}
        </div>
      </StoreShell>
    );
  }

  if (!user) {
    return (
      <StoreShell>
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {t.account.title}
          </h1>
          <p className="text-sm text-slate-500">
            {locale === "vi"
              ? "Vui lòng đăng nhập để xem thông tin tài khoản và lịch sử đơn hàng."
              : "Please sign in to access your account and order history."}
          </p>
          <Link
            href="/tai-khoan/dang-nhap"
            className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold"
          >
            {t.nav.login}
          </Link>
        </div>
      </StoreShell>
    );
  }

  const orderStatusMap = t.orderStatus as Record<string, string>;
  const paymentStatusMap = t.paymentStatus as Record<string, string>;

  return (
    <StoreShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-[#0F172A] text-white rounded-3xl p-5 border border-slate-800 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-white shrink-0">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{user.fullName}</p>
                  <p className="text-xs text-slate-400 truncate">{user.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px] font-bold uppercase">
                  {user.role}
                </span>
                {user.isDemo && (
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase">
                    DEMO
                  </span>
                )}
              </div>
              {(user.role === "ADMIN" || user.role === "STAFF") && (
                <Link
                  href="/admin"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {locale === "vi" ? "Vào trang Quản trị" : "Open Admin Portal"}
                </Link>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-3 space-y-1 shadow-sm">
              {[
                { id: "orders" as const, icon: Package, label: t.account.orders },
                { id: "profile" as const, icon: User, label: t.account.profile },
                {
                  id: "addresses" as const,
                  icon: MapPin,
                  label: t.account.addresses,
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    tab === item.id
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </aside>

          {/* Content */}
          <div className="lg:col-span-9">
            {/* ORDERS TAB */}
            {tab === "orders" && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {t.account.orders}
                </h2>
                {ordersLoading ? (
                  <p className="text-sm text-slate-500">{t.common.loading}</p>
                ) : orders.length === 0 ? (
                  <div className="py-10 text-center space-y-3">
                    <Package className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-sm text-slate-500">{t.account.noOrders}</p>
                    <Link
                      href="/san-pham"
                      className="inline-block px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                    >
                      {t.home.shopNow}
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                          <div>
                            <span className="font-mono font-bold text-indigo-600 text-sm">
                              {order.orderCode}
                            </span>
                            <span className="text-xs text-slate-400 ml-2.5">
                              {formatDate(order.createdAt, locale)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                              {orderStatusMap[order.status] || order.status}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {paymentStatusMap[order.paymentStatus] ||
                                order.paymentStatus}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="text-slate-700">
                                {item.productName}{" "}
                                <span className="text-slate-400">
                                  x{item.quantity}
                                </span>
                              </span>
                              <span className="font-semibold text-slate-900">
                                {formatVND(item.price * item.quantity, locale)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 text-slate-500">
                            <Truck className="w-4 h-4 text-emerald-600" />
                            <span>
                              {order.shippingProvider}
                              {order.trackingCode
                                ? ` • ${order.trackingCode}`
                                : ""}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-slate-900">
                            {t.cart.total}:{" "}
                            <span className="text-indigo-600">
                              {formatVND(order.total, locale)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE TAB */}
            {tab === "profile" && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {t.account.profile}
                </h2>
                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-4 max-w-lg"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.auth.email}
                    </label>
                    <input
                      disabled
                      type="email"
                      value={user.email}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.auth.fullName}
                    </label>
                    <input
                      required
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          fullName: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.auth.phone}
                    </label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, phone: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      {t.account.security}
                    </h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {locale === "vi"
                          ? "Mật khẩu hiện tại"
                          : "Current Password"}
                      </label>
                      <input
                        type="password"
                        value={profileForm.currentPassword}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            currentPassword: e.target.value,
                          })
                        }
                        className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {locale === "vi" ? "Mật khẩu mới" : "New Password"}
                      </label>
                      <input
                        type="password"
                        minLength={6}
                        value={profileForm.newPassword}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            newPassword: e.target.value,
                          })
                        }
                        className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {savingProfile ? t.common.loading : t.account.saveChanges}
                  </button>
                </form>
              </div>
            )}

            {/* ADDRESSES TAB */}
            {tab === "addresses" && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {t.account.addresses}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.account.addAddress}
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={handleCreateAddress}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <input
                      required
                      placeholder={t.checkout.fullName}
                      value={addrForm.recipientName}
                      onChange={(e) =>
                        setAddrForm({
                          ...addrForm,
                          recipientName: e.target.value,
                        })
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                    <input
                      required
                      placeholder={t.checkout.phone}
                      value={addrForm.phone}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, phone: e.target.value })
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                    <input
                      required
                      placeholder={t.checkout.province}
                      value={addrForm.province}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, province: e.target.value })
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                    <input
                      required
                      placeholder={t.checkout.district}
                      value={addrForm.district}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, district: e.target.value })
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                    <input
                      required
                      placeholder={t.checkout.ward}
                      value={addrForm.ward}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, ward: e.target.value })
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                    <input
                      required
                      placeholder={t.checkout.street}
                      value={addrForm.street}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, street: e.target.value })
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                    <label className="sm:col-span-2 flex items-center gap-2 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={addrForm.isDefault}
                        onChange={(e) =>
                          setAddrForm({
                            ...addrForm,
                            isDefault: e.target.checked,
                          })
                        }
                      />
                      {t.account.defaultAddress}
                    </label>
                    <div className="sm:col-span-2 flex gap-2">
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.common.save}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddrForm(false)}
                        className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        {t.common.cancel}
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {addr.recipientName}
                          </p>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              {t.account.defaultAddress}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          {addr.phone}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {addr.street}, {addr.ward}, {addr.district},{" "}
                          {addr.province}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        {!addr.isDefault ? (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addr.id)}
                            className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                          >
                            {locale === "vi"
                              ? "Đặt làm mặc định"
                              : "Set as default"}
                          </button>
                        ) : (
                          <span />
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label={t.common.delete}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
