"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Lock,
  MapPin,
  Truck,
  CreditCard,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Tag,
  QrCode,
  Wallet,
  Banknote,
  ArrowRight,
  Plus,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";
import { formatVND } from "@/lib/format";

interface SavedAddress {
  id: string;
  recipientName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  isDefault: boolean;
}

interface ShippingRate {
  provider: "GHN" | "GHTK" | "VIETTEL_POST";
  providerName: string;
  mode: "SANDBOX" | "LIVE";
  fee: number;
  freeShippingApplied: boolean;
  estimatedDays: string;
  serviceName: string;
}

interface CreatedOrderResult {
  order: {
    id: string;
    orderCode: string;
    status: string;
    paymentStatus: string;
    paymentMethod: string;
    total: number;
  };
  payment: {
    provider: string;
    mode: "SANDBOX" | "LIVE";
    status: string;
    transactionRef: string;
    qrCodeUrl?: string;
    bankInfo?: {
      bankId: string;
      accountNo: string;
      accountName: string;
      content: string;
      amount: number;
    };
    instructions: string;
  };
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const {
    locale,
    t,
    user,
    authLoading,
    cart,
    cartSubtotal,
    clearCart,
    showToast,
  } = useApp();

  // Saved addresses
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("new");
  const [form, setForm] = useState({
    recipientName: "",
    phone: "",
    province: "TP. Hồ Chí Minh",
    district: "Quận 1",
    ward: "Phường Bến Nghé",
    street: "",
    note: "",
  });

  // Shipping
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [shippingProvider, setShippingProvider] = useState<
    "GHN" | "GHTK" | "VIETTEL_POST"
  >("GHN");

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<
    "COD" | "BANK_QR" | "MOMO" | "VNPAY" | "CARD"
  >("COD");

  // Voucher
  const [voucherInput, setVoucherInput] = useState(
    searchParams.get("voucher") || ""
  );
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [voucherError, setVoucherError] = useState("");

  // Submit & Sandbox Confirmation State
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [orderResult, setOrderResult] = useState<CreatedOrderResult | null>(
    null
  );
  const [sandboxLoading, setSandboxLoading] = useState(false);

  // Load saved addresses when logged in
  useEffect(() => {
    if (!user) return;
    fetch("/api/account/addresses")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list: SavedAddress[] = data?.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def.id);
          setForm((prev) => ({
            ...prev,
            recipientName: def.recipientName,
            phone: def.phone,
            province: def.province,
            district: def.district,
            ward: def.ward,
            street: def.street,
          }));
        } else {
          setForm((prev) => ({
            ...prev,
            recipientName: user.fullName || "",
            phone: user.phone || "",
          }));
        }
      })
      .catch(() => {});
  }, [user]);

  // Auto-apply voucher if passed via URL
  useEffect(() => {
    const code = searchParams.get("voucher");
    if (code && cartSubtotal > 0 && !appliedVoucher) {
      fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: cartSubtotal }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.valid) {
            setAppliedVoucher({
              code: data.voucher.code,
              discountAmount: data.discountAmount,
            });
          }
        })
        .catch(() => {});
    }
  }, [searchParams, cartSubtotal, appliedVoucher]);

  // Calculate shipping rates dynamically
  useEffect(() => {
    if (!form.province || !form.district || cart.length === 0) return;
    const netSubtotal = Math.max(
      0,
      cartSubtotal - (appliedVoucher?.discountAmount ?? 0)
    );
    let active = true;
    fetch("/api/shipping/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        province: form.province,
        district: form.district,
        ward: form.ward,
        subtotal: netSubtotal,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.rates)) {
          setShippingRates(data.rates);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [form.province, form.district, form.ward, cart.length, cartSubtotal, appliedVoucher]);

  const handleSelectAddress = (addrId: string) => {
    setSelectedAddressId(addrId);
    if (addrId === "new") {
      setForm({
        recipientName: user?.fullName || "",
        phone: user?.phone || "",
        province: "TP. Hồ Chí Minh",
        district: "Quận 1",
        ward: "",
        street: "",
        note: form.note,
      });
      return;
    }
    const found = addresses.find((a) => a.id === addrId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        recipientName: found.recipientName,
        phone: found.phone,
        province: found.province,
        district: found.district,
        ward: found.ward,
        street: found.street,
      }));
    }
  };

  const handleApplyVoucher = async () => {
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;
    setVoucherError("");
    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setVoucherError(data.error || "Invalid voucher");
        setAppliedVoucher(null);
      } else {
        setAppliedVoucher({
          code: data.voucher.code,
          discountAmount: data.discountAmount,
        });
        showToast(
          locale === "vi"
            ? `Đã áp dụng mã ${data.voucher.code}`
            : `Applied voucher ${data.voucher.code}`,
          "success"
        );
      }
    } catch {
      setVoucherError(t.common.error);
    }
  };

  const selectedRate = shippingRates.find(
    (r) => r.provider === shippingProvider
  );
  const shippingFee = selectedRate?.fee ?? 0;
  const discountAmount = appliedVoucher?.discountAmount ?? 0;
  const grandTotal = Math.max(0, cartSubtotal - discountAmount + shippingFee);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({
            productId: c.productId,
            quantity: c.quantity,
          })),
          shippingAddress: {
            recipientName: form.recipientName,
            phone: form.phone,
            province: form.province,
            district: form.district,
            ward: form.ward,
            street: form.street,
          },
          paymentMethod,
          shippingProvider,
          voucherCode: appliedVoucher?.code || null,
          note: form.note || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || t.common.error);
        return;
      }

      setOrderResult(data);
      clearCart();
      showToast(t.checkout.orderSuccess, "success");
    } catch {
      setSubmitError(t.common.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxConfirm = async (outcome: "SANDBOX_PAID" | "FAILED") => {
    if (!orderResult) return;
    setSandboxLoading(true);
    try {
      const res = await fetch("/api/payments/sandbox-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionRef: orderResult.payment.transactionRef,
          outcome,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t.common.error, "error");
        return;
      }
      setOrderResult((prev) =>
        prev
          ? {
              ...prev,
              order: {
                ...prev.order,
                status: data.order.status,
                paymentStatus: data.order.paymentStatus,
              },
              payment: {
                ...prev.payment,
                status: data.transaction.status,
              },
            }
          : null
      );
      showToast(
        outcome === "SANDBOX_PAID"
          ? locale === "vi"
            ? "Đã xác nhận thanh toán SANDBOX thành công!"
            : "SANDBOX payment confirmed!"
          : locale === "vi"
          ? "Đã ghi nhận trạng thái thất bại (SANDBOX)."
          : "Recorded SANDBOX payment failure.",
        outcome === "SANDBOX_PAID" ? "success" : "info"
      );
    } catch {
      showToast(t.common.error, "error");
    } finally {
      setSandboxLoading(false);
    }
  };

  // 1. Order Created / Sandbox Confirmation Screen
  if (orderResult) {
    const isSandboxPending =
      orderResult.payment.mode === "SANDBOX" &&
      orderResult.order.paymentStatus === "SANDBOX_PENDING";

    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {t.checkout.orderSuccess}
            </h1>
            <p className="text-sm text-slate-500">
              {t.checkout.orderCode}:{" "}
              <span className="font-mono font-bold text-indigo-600 text-base">
                {orderResult.order.orderCode}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div>
              <p className="text-slate-400">{t.cart.total}</p>
              <p className="font-bold text-slate-900 mt-0.5">
                {formatVND(orderResult.order.total, locale)}
              </p>
            </div>
            <div>
              <p className="text-slate-400">{t.checkout.paymentMethod}</p>
              <p className="font-bold text-slate-900 mt-0.5">
                {orderResult.order.paymentMethod}
              </p>
            </div>
            <div>
              <p className="text-slate-400">{t.common.status}</p>
              <p className="font-bold text-cyan-700 mt-0.5">
                {orderResult.order.status}
              </p>
            </div>
            <div>
              <p className="text-slate-400">
                {locale === "vi" ? "Thanh toán" : "Payment"}
              </p>
              <p className="font-bold text-emerald-700 mt-0.5">
                {orderResult.order.paymentStatus}
              </p>
            </div>
          </div>

          {/* Sandbox Payment Confirmation Panel */}
          {orderResult.payment.mode === "SANDBOX" &&
            orderResult.order.paymentMethod !== "COD" && (
              <div className="rounded-2xl bg-amber-50/90 border border-amber-300/80 p-5 space-y-4">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded bg-amber-200 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider mb-1">
                      SANDBOX TEST MODE
                    </span>
                    <h2 className="text-sm font-bold text-amber-950">
                      {locale === "vi"
                        ? "Mô phỏng xác nhận thanh toán (Không trừ tiền thật)"
                        : "Simulated Payment Confirmation (No real charge)"}
                    </h2>
                    <p className="text-xs text-amber-800 mt-1">
                      {orderResult.payment.instructions}
                    </p>
                    <p className="text-xs font-mono text-amber-900 mt-1">
                      Ref: {orderResult.payment.transactionRef}
                    </p>
                  </div>
                </div>

                {orderResult.payment.qrCodeUrl && (
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-white rounded-xl p-4 border border-amber-200">
                    <img
                      src={orderResult.payment.qrCodeUrl}
                      alt="VietQR Sandbox"
                      className="w-40 h-40 object-contain rounded-lg border border-slate-200"
                    />
                    {orderResult.payment.bankInfo && (
                      <div className="text-xs space-y-1 text-slate-700">
                        <p>
                          <strong>Bank:</strong>{" "}
                          {orderResult.payment.bankInfo.bankId}
                        </p>
                        <p>
                          <strong>Account:</strong>{" "}
                          {orderResult.payment.bankInfo.accountNo}
                        </p>
                        <p>
                          <strong>Name:</strong>{" "}
                          {orderResult.payment.bankInfo.accountName}
                        </p>
                        <p>
                          <strong>Content:</strong>{" "}
                          <span className="font-mono font-bold text-indigo-700">
                            {orderResult.payment.bankInfo.content}
                          </span>
                        </p>
                        <p>
                          <strong>Amount:</strong>{" "}
                          {formatVND(orderResult.payment.bankInfo.amount, locale)}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {isSandboxPending ? (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={sandboxLoading}
                      onClick={() => handleSandboxConfirm("SANDBOX_PAID")}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {locale === "vi"
                        ? "Xác nhận ĐÃ THANH TOÁN (SANDBOX)"
                        : "Confirm SANDBOX PAID"}
                    </button>
                    <button
                      type="button"
                      disabled={sandboxLoading}
                      onClick={() => handleSandboxConfirm("FAILED")}
                      className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      {locale === "vi" ? "Mô phỏng Thất bại" : "Simulate Failed"}
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                    {locale === "vi"
                      ? `Trạng thái giao dịch Sandbox hiện tại: ${orderResult.order.paymentStatus}`
                      : `Current Sandbox transaction status: ${orderResult.order.paymentStatus}`}
                  </div>
                )}
              </div>
            )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/tai-khoan"
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
            >
              {t.account.orders}
            </Link>
            <Link
              href={`/tra-cuu-don-hang?code=${encodeURIComponent(
                orderResult.order.orderCode
              )}`}
              className="px-5 py-2.5 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200 text-sm font-semibold hover:bg-cyan-100"
            >
              {t.checkout.trackOrder}
            </Link>
            <Link
              href="/san-pham"
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            >
              {t.cart.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. Auth Gate (Required before checkout)
  if (!authLoading && !user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {locale === "vi"
              ? "Đăng nhập để tiếp tục thanh toán"
              : "Sign in to complete checkout"}
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            {locale === "vi"
              ? "Để bảo vệ quyền lợi bảo hành, lưu sổ địa chỉ và theo dõi trạng thái vận chuyển chính xác, vui lòng đăng nhập hoặc tạo tài khoản HTechGear."
              : "To protect your warranty, save shipping addresses, and track order status in real time, please sign in or create an HTechGear account."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href="/tai-khoan/dang-nhap?redirect=/thanh-toan"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold shadow-md"
            >
              {t.nav.login}
            </Link>
            <Link
              href="/tai-khoan/dang-ky?redirect=/thanh-toan"
              className="px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
            >
              {t.nav.register}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Empty cart check
  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          {t.cart.empty}
        </h1>
        <Link
          href="/san-pham"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold"
        >
          {t.cart.continueShopping}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {t.checkout.title}
        </h1>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
          <ShieldAlert className="w-3.5 h-3.5" />
          {t.checkout.sandboxNotice}
        </span>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Shipping + Carrier + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-cyan-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.checkout.shippingInfo}
              </h2>
            </div>

            {/* Saved Address Picker */}
            {addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectAddress(addr.id)}
                    className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      selectedAddressId === addr.id
                        ? "border-cyan-500 bg-cyan-50/50 ring-2 ring-cyan-500/15"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {addr.recipientName}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                          {t.account.defaultAddress}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{addr.phone}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {addr.street}, {addr.ward}, {addr.district}, {addr.province}
                    </p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleSelectAddress("new")}
                  className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl border border-dashed text-sm font-semibold transition-all cursor-pointer ${
                    selectedAddressId === "new"
                      ? "border-cyan-500 bg-cyan-50/50 text-cyan-700"
                      : "border-slate-300 text-slate-600 hover:border-slate-400"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  {t.account.addAddress}
                </button>
              </div>
            )}

            {/* Address Form Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.checkout.fullName} *
                </label>
                <input
                  required
                  type="text"
                  value={form.recipientName}
                  onChange={(e) =>
                    setForm({ ...form, recipientName: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.checkout.phone} *
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.checkout.province} *
                </label>
                <input
                  required
                  type="text"
                  value={form.province}
                  onChange={(e) =>
                    setForm({ ...form, province: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.checkout.district} *
                </label>
                <input
                  required
                  type="text"
                  value={form.district}
                  onChange={(e) =>
                    setForm({ ...form, district: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.checkout.ward} *
                </label>
                <input
                  required
                  type="text"
                  value={form.ward}
                  onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.checkout.street} *
                </label>
                <input
                  required
                  type="text"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.checkout.note}
                </label>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>

          {/* Shipping Carrier Selector */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-emerald-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.checkout.shippingProvider}
              </h2>
            </div>

            <div className="space-y-2.5">
              {(shippingRates.length > 0
                ? shippingRates
                : [
                    {
                      provider: "GHN" as const,
                      providerName: t.shippingProvider.GHN,
                      mode: "SANDBOX" as const,
                      fee: 25000,
                      freeShippingApplied: false,
                      estimatedDays: "1-2 ngày",
                      serviceName: "GHN Express",
                    },
                    {
                      provider: "GHTK" as const,
                      providerName: t.shippingProvider.GHTK,
                      mode: "SANDBOX" as const,
                      fee: 22000,
                      freeShippingApplied: false,
                      estimatedDays: "1-3 ngày",
                      serviceName: "GHTK Tiết Kiệm",
                    },
                    {
                      provider: "VIETTEL_POST" as const,
                      providerName: t.shippingProvider.VIETTEL_POST,
                      mode: "SANDBOX" as const,
                      fee: 28000,
                      freeShippingApplied: false,
                      estimatedDays: "2-3 ngày",
                      serviceName: "Viettel Post",
                    },
                  ]
              ).map((rate) => (
                <label
                  key={rate.provider}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    shippingProvider === rate.provider
                      ? "border-cyan-500 bg-cyan-50/40 ring-2 ring-cyan-500/15"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shippingProvider"
                      checked={shippingProvider === rate.provider}
                      onChange={() => setShippingProvider(rate.provider)}
                      className="text-cyan-600 focus:ring-cyan-500"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {rate.providerName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {rate.serviceName} • {rate.estimatedDays}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {rate.fee === 0 ? (
                      <span className="text-emerald-600">
                        {t.cart.freeShipping}
                      </span>
                    ) : (
                      formatVND(rate.fee, locale)
                    )}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.checkout.paymentMethod}
              </h2>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: "COD" as const,
                  icon: Banknote,
                  title: t.paymentMethod.COD,
                  desc:
                    locale === "vi"
                      ? "Thanh toán tiền mặt khi nhận hàng"
                      : "Pay with cash upon delivery",
                  badge: null,
                  disabled: false,
                },
                {
                  id: "BANK_QR" as const,
                  icon: QrCode,
                  title: `${t.paymentMethod.BANK_QR} (VietQR)`,
                  desc:
                    locale === "vi"
                      ? "Quét mã VietQR chuyển khoản nhanh (Sandbox Test)"
                      : "Scan VietQR instant bank transfer (Sandbox Test)",
                  badge: "SANDBOX",
                  disabled: false,
                },
                {
                  id: "MOMO" as const,
                  icon: Wallet,
                  title: t.paymentMethod.MOMO,
                  desc:
                    locale === "vi"
                      ? "Thanh toán qua ví điện tử MoMo (Sandbox Test)"
                      : "Pay with MoMo E-Wallet (Sandbox Test)",
                  badge: "SANDBOX",
                  disabled: false,
                },
                {
                  id: "VNPAY" as const,
                  icon: CreditCard,
                  title: t.paymentMethod.VNPAY,
                  desc:
                    locale === "vi"
                      ? "Cổng thanh toán VNPay QR / ATM (Sandbox Test)"
                      : "VNPay QR / ATM Gateway (Sandbox Test)",
                  badge: "SANDBOX",
                  disabled: false,
                },
                {
                  id: "CARD" as const,
                  icon: CreditCard,
                  title: t.paymentMethod.CARD,
                  desc:
                    locale === "vi"
                      ? "Stripe / OnePay — Sắp ra mắt (Sẵn sàng tích hợp)"
                      : "Stripe / OnePay — Coming soon (Ready to integrate)",
                  badge: locale === "vi" ? "Sắp ra mắt" : "Ready to integrate",
                  disabled: true,
                },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    m.disabled
                      ? "border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed"
                      : paymentMethod === m.id
                      ? "border-cyan-500 bg-cyan-50/40 ring-2 ring-cyan-500/15 cursor-pointer"
                      : "border-slate-200 hover:border-slate-300 cursor-pointer"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      disabled={m.disabled}
                      checked={paymentMethod === m.id}
                      onChange={() => !m.disabled && setPaymentMethod(m.id)}
                      className="text-cyan-600 focus:ring-cyan-500"
                    />
                    <m.icon className="w-5 h-5 text-slate-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {m.title}
                      </p>
                      <p className="text-xs text-slate-500">{m.desc}</p>
                    </div>
                  </div>
                  {m.badge && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                      {m.badge}
                    </span>
                  )}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {t.checkout.orderSummary} ({cart.length})
            </h2>

            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.productId} className="py-3 flex gap-3 items-center">
                  <img
                    src={item.imageUrl || "/images/prod-mouse-1.png"}
                    alt={locale === "vi" ? item.nameVi : item.nameEn}
                    className="w-12 h-12 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-1">
                      {locale === "vi" ? item.nameVi : item.nameEn}
                    </p>
                    <p className="text-xs text-slate-500">
                      x{item.quantity} •{" "}
                      {formatVND(item.salePrice ?? item.price, locale)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 shrink-0">
                    {formatVND(
                      (item.salePrice ?? item.price) * item.quantity,
                      locale
                    )}
                  </span>
                </div>
              ))}
            </div>

            {/* Voucher */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder={t.cart.voucherPlaceholder}
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs uppercase text-slate-900 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="px-4 h-10 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {t.cart.applyVoucher}
                </button>
              </div>
              {voucherError && (
                <p className="text-xs text-rose-600 mt-1">{voucherError}</p>
              )}
              {appliedVoucher && (
                <p className="text-xs text-emerald-600 font-semibold mt-1">
                  ✓ {appliedVoucher.code} (-
                  {formatVND(appliedVoucher.discountAmount, locale)})
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 pt-3 border-t border-slate-100 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>{t.cart.subtotal}</span>
                <span className="font-semibold text-slate-900">
                  {formatVND(cartSubtotal, locale)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>{t.cart.discount}</span>
                  <span className="font-semibold">
                    -{formatVND(discountAmount, locale)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>{t.cart.shipping}</span>
                <span className="font-semibold text-slate-900">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-600">
                      {t.cart.freeShipping}
                    </span>
                  ) : (
                    formatVND(shippingFee, locale)
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-slate-900">
                <span>{t.cart.total}</span>
                <span className="font-display text-2xl text-indigo-600">
                  {formatVND(grandTotal, locale)}
                </span>
              </div>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>
                {submitting ? t.checkout.processing : t.checkout.placeOrder}
              </span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <StoreShell>
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-500">
            Loading checkout...
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </StoreShell>
  );
}
