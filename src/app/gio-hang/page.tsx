"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Tag,
  Truck,
  ArrowRight,
  CheckCircle2,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";
import { formatVND } from "@/lib/format";

const FREE_SHIPPING_THRESHOLD = 2_000_000;

interface AppliedVoucher {
  code: string;
  discountAmount: number;
  type: string;
  value: number;
}

export default function CartPage() {
  const router = useRouter();
  const {
    locale,
    t,
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    showToast,
  } = useApp();

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<AppliedVoucher | null>(
    null
  );
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState("");

  // Quick shipping estimator
  const [estProvince, setEstProvince] = useState("TP. Hồ Chí Minh");
  const [estFee, setEstFee] = useState<number>(0);

  useEffect(() => {
    if (cart.length === 0) {
      setEstFee(0);
      return;
    }
    const netSubtotal = Math.max(
      0,
      cartSubtotal - (appliedVoucher?.discountAmount ?? 0)
    );
    if (netSubtotal >= FREE_SHIPPING_THRESHOLD) {
      setEstFee(0);
      return;
    }
    let active = true;
    fetch("/api/shipping/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        province: estProvince,
        district: "Quận 1",
        subtotal: netSubtotal,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.rates) && data.rates.length > 0) {
          setEstFee(data.rates[0].fee ?? 25000);
        }
      })
      .catch(() => {
        if (active) setEstFee(25000);
      });
    return () => {
      active = false;
    };
  }, [cart.length, cartSubtotal, appliedVoucher, estProvince]);

  const handleApplyVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;
    setVoucherLoading(true);
    setVoucherError("");

    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setVoucherError(
          data.error ||
            (locale === "vi" ? "Mã giảm giá không hợp lệ" : "Invalid voucher")
        );
        setAppliedVoucher(null);
      } else {
        setAppliedVoucher({
          code: data.voucher.code,
          discountAmount: data.discountAmount,
          type: data.voucher.type,
          value: data.voucher.value,
        });
        showToast(
          locale === "vi"
            ? `Áp dụng mã ${data.voucher.code} thành công!`
            : `Voucher ${data.voucher.code} applied!`,
          "success"
        );
      }
    } catch {
      setVoucherError(t.common.error);
    } finally {
      setVoucherLoading(false);
    }
  };

  const discountAmount = appliedVoucher?.discountAmount ?? 0;
  const total = Math.max(0, cartSubtotal - discountAmount + estFee);
  const remainingForFreeShip = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - Math.max(0, cartSubtotal - discountAmount)
  );

  const handleCheckout = () => {
    const qs = appliedVoucher?.code
      ? `?voucher=${encodeURIComponent(appliedVoucher.code)}`
      : "";
    router.push(`/thanh-toan${qs}`);
  };

  return (
    <StoreShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
          {t.cart.title}
        </h1>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">{t.cart.empty}</h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {t.cart.emptyDesc}
            </p>
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold shadow-md"
            >
              {t.cart.continueShopping}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free shipping progress */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
                <Truck className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="flex-1 text-sm">
                  {remainingForFreeShip === 0 ? (
                    <span className="font-semibold text-emerald-700">
                      {locale === "vi"
                        ? "Đơn hàng của bạn được MIỄN PHÍ VẬN CHUYỂN toàn quốc!"
                        : "Your order qualifies for FREE nationwide shipping!"}
                    </span>
                  ) : (
                    <span className="text-slate-600">
                      {locale === "vi" ? "Mua thêm " : "Add "}
                      <strong className="text-slate-900">
                        {formatVND(remainingForFreeShip, locale)}
                      </strong>
                      {locale === "vi"
                        ? " để được miễn phí vận chuyển."
                        : " more for free shipping."}
                    </span>
                  )}
                </div>
              </div>

              {cart.map((item) => {
                const unitPrice = item.salePrice ?? item.price;
                const name = locale === "vi" ? item.nameVi : item.nameEn;
                return (
                  <div
                    key={item.productId}
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                  >
                    <Link
                      href={`/san-pham/${item.slug}`}
                      className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200"
                    >
                      <img
                        src={item.imageUrl || "/images/prod-mouse-1.png"}
                        alt={name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {item.brandName && (
                          <span className="text-[11px] font-bold uppercase text-indigo-600">
                            {item.brandName}
                          </span>
                        )}
                        <span className="text-xs text-slate-400 font-mono">
                          {item.sku}
                        </span>
                      </div>
                      <Link
                        href={`/san-pham/${item.slug}`}
                        className="text-sm sm:text-base font-bold text-slate-900 hover:text-cyan-600 line-clamp-2"
                      >
                        {name}
                      </Link>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {formatVND(unitPrice, locale)}
                        </span>
                        {item.salePrice && item.salePrice < item.price && (
                          <span className="text-xs text-slate-400 line-through">
                            {formatVND(item.price, locale)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.productId, item.quantity - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200/70 rounded-l-xl cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.stock}
                          onClick={() =>
                            updateCartQty(item.productId, item.quantity + 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200/70 rounded-r-xl disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[105px]">
                        <p className="font-display text-sm sm:text-base font-bold text-slate-900">
                          {formatVND(unitPrice * item.quantity, locale)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={t.cart.remove}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.checkout.orderSummary}
                </h2>

                {/* Voucher Form */}
                <div>
                  <form onSubmit={handleApplyVoucher} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value)}
                        placeholder={t.cart.voucherPlaceholder}
                        className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 uppercase focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={voucherLoading || !voucherInput.trim()}
                      className="px-4 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      {t.cart.applyVoucher}
                    </button>
                  </form>
                  {voucherError && (
                    <p className="text-xs text-rose-600 mt-1.5">{voucherError}</p>
                  )}
                  {appliedVoucher && (
                    <div className="mt-2 flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {appliedVoucher.code} (-
                        {formatVND(appliedVoucher.discountAmount, locale)})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedVoucher(null);
                          setVoucherInput("");
                        }}
                        className="text-emerald-700 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Shipping Estimator */}
                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    {locale === "vi"
                      ? "Ước tính phí vận chuyển theo khu vực"
                      : "Estimate shipping by region"}
                  </label>
                  <select
                    value={estProvince}
                    onChange={(e) => setEstProvince(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Cần Thơ">Cần Thơ / Tỉnh thành khác</option>
                  </select>
                </div>

                {/* Totals */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100 text-sm">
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
                      {estFee === 0 ? (
                        <span className="text-emerald-600">
                          {t.cart.freeShipping}
                        </span>
                      ) : (
                        formatVND(estFee, locale)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-slate-900">
                    <span>{t.cart.total}</span>
                    <span className="font-display text-xl text-indigo-600">
                      {formatVND(total, locale)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>{t.cart.proceedCheckout}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </StoreShell>
  );
}
