"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  PackageSearch,
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Box,
  CreditCard,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";
import { formatDate, formatVND } from "@/lib/format";

interface TrackedOrder {
  id: string;
  orderCode: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  shippingProvider: string;
  trackingCode: string | null;
  shippingStatus: string;
  shippingDestination: {
    recipientName?: string;
    district?: string;
    province?: string;
  };
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    sku: string;
    price: number;
    quantity: number;
  }>;
}

const ORDER_STEPS = [
  "PENDING",
  "CONFIRMED",
  "PACKING",
  "SHIPPING",
  "DELIVERED",
] as const;

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { locale, t } = useApp();

  const [orderCode, setOrderCode] = useState(searchParams.get("code") || "");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode: orderCode.trim(),
          contact: contact.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            (locale === "vi"
              ? "Không tìm thấy đơn hàng hoặc thông tin liên hệ không khớp."
              : "Order not found or contact info does not match.")
        );
        return;
      }
      setOrder(data.order);
    } catch {
      setError(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  const orderStatusMap = t.orderStatus as Record<string, string>;
  const paymentStatusMap = t.paymentStatus as Record<string, string>;
  const currentStepIdx = order
    ? ORDER_STEPS.indexOf(order.status as (typeof ORDER_STEPS)[number])
    : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-[#0F172A] text-cyan-400 flex items-center justify-center mx-auto mb-3">
          <PackageSearch className="w-7 h-7" />
        </div>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          {t.checkout.trackOrder}
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          {locale === "vi"
            ? "Nhập mã đơn hàng (VD: HTG-...) cùng số điện thoại hoặc email đặt hàng để kiểm tra tiến độ giao hàng."
            : "Enter your order code (e.g. HTG-...) and the phone number or email used at checkout."}
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            {t.checkout.orderCode} *
          </label>
          <input
            required
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="HTG-261218-XXXXX"
            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono uppercase text-slate-900 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            {locale === "vi" ? "Email hoặc Số điện thoại *" : "Email or Phone *"}
          </label>
          <input
            required
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="demo@htechgear.vn / 090..."
            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="sm:col-span-2 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{locale === "vi" ? "Tra cứu" : "Track"}</span>
          </button>
        </div>

        {error && (
          <div className="sm:col-span-12 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}
      </form>

      {order && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-400">{t.checkout.orderCode}</p>
              <p className="font-mono text-xl font-bold text-indigo-600">
                {order.orderCode}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {formatDate(order.createdAt, locale)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                {orderStatusMap[order.status] || order.status}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {paymentStatusMap[order.paymentStatus] || order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Progress Stepper */}
          {order.status !== "CANCELLED" && (
            <div className="grid grid-cols-5 gap-2">
              {ORDER_STEPS.map((step, idx) => {
                const active = idx <= currentStepIdx;
                return (
                  <div key={step} className="text-center space-y-1.5">
                    <div
                      className={`h-2 rounded-full ${
                        active
                          ? "bg-gradient-to-r from-cyan-500 to-indigo-600"
                          : "bg-slate-200"
                      }`}
                    />
                    <p
                      className={`text-[10px] sm:text-xs font-semibold ${
                        active ? "text-slate-900" : "text-slate-400"
                      }`}
                    >
                      {orderStatusMap[step] || step}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Carrier & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-700">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>{t.checkout.shippingProvider}</span>
              </div>
              <p className="text-slate-600">
                {order.shippingProvider}
                {order.trackingCode ? ` • ${order.trackingCode}` : ""}
              </p>
              <p className="text-slate-500">
                {[
                  order.shippingDestination?.recipientName,
                  order.shippingDestination?.district,
                  order.shippingDestination?.province,
                ]
                  .filter(Boolean)
                  .join(" — ")}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-700">
                <CreditCard className="w-4 h-4 text-indigo-600" />
                <span>{t.checkout.paymentMethod}</span>
              </div>
              <p className="text-slate-600">{order.paymentMethod}</p>
              <p className="text-slate-500">
                {paymentStatusMap[order.paymentStatus] || order.paymentStatus}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Box className="w-4 h-4 text-cyan-600" />
              <span>{t.nav.products}</span>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {item.productName}
                    </p>
                    <p className="text-xs text-slate-400">
                      SKU: {item.sku} • x{item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">
                    {formatVND(item.price * item.quantity, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <span className="text-sm font-semibold text-slate-600 inline-flex items-center gap-1.5">
              {order.status === "DELIVERED" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <Clock className="w-4 h-4 text-cyan-500" />
              )}
              {t.cart.total}
            </span>
            <span className="font-display text-2xl font-bold text-indigo-600">
              {formatVND(order.total, locale)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <StoreShell>
      <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
        <TrackOrderContent />
      </Suspense>
    </StoreShell>
  );
}
