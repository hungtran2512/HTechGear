"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, Mail, Lock, Sparkles, ArrowRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/tai-khoan";
  const { locale, t, refreshUser, showToast } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        return;
      }
      await refreshUser();
      showToast(
        locale === "vi" ? "Đăng nhập thành công!" : "Signed in successfully!",
        "success"
      );
      router.push(redirect);
    } catch {
      setError(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 text-cyan-400 flex items-center justify-center mx-auto mb-3">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {t.auth.loginTitle}
          </h1>
          <p className="text-xs text-slate-500">
            {locale === "vi"
              ? "Quản lý đơn hàng, sổ địa chỉ và bảo hành sản phẩm."
              : "Manage orders, shipping addresses, and warranties."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.auth.email}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-600">
                {t.auth.password}
              </label>
              <Link
                href="/tai-khoan/quen-mat-khau"
                className="text-xs font-semibold text-indigo-600 hover:text-cyan-600"
              >
                {t.auth.forgotPassword}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white text-sm font-semibold shadow-md inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <span>{loading ? t.common.loading : t.auth.loginBtn}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Quick Demo Accounts Hint */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{t.auth.demoAccountsHint}</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("demo@htechgear.vn", "Demo@123")}
              className="text-left px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-cyan-400 text-xs transition-colors cursor-pointer"
            >
              <span className="font-bold text-slate-900 block">
                {locale === "vi" ? "Khách hàng Demo" : "Demo Customer"}
              </span>
              <span className="font-mono text-slate-500">
                demo@htechgear.vn / Demo@123
              </span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@htechgear.vn", "Admin@123")}
              className="text-left px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 text-xs transition-colors cursor-pointer"
            >
              <span className="font-bold text-indigo-700 block">
                Admin Demo
              </span>
              <span className="font-mono text-slate-500">
                admin@htechgear.vn / Admin@123
              </span>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500">
          {t.auth.noAccount}{" "}
          <Link
            href={`/tai-khoan/dang-ky${
              redirect !== "/tai-khoan"
                ? `?redirect=${encodeURIComponent(redirect)}`
                : ""
            }`}
            className="font-bold text-indigo-600 hover:text-cyan-600"
          >
            {t.auth.registerBtn}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <StoreShell>
      <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </StoreShell>
  );
}
