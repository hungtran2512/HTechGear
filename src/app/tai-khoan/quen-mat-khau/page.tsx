"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Mail, Lock, CheckCircle2, ArrowLeft } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";

export default function ForgotPasswordPage() {
  const { locale, t, showToast } = useApp();

  const [step, setStep] = useState<"forgot" | "reset" | "done">("forgot");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [sandboxTokenHint, setSandboxTokenHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        return;
      }
      if (data.sandboxResetToken) {
        setSandboxTokenHint(data.sandboxResetToken);
        setToken(data.sandboxResetToken);
      }
      setStep("reset");
      showToast(
        locale === "vi"
          ? "Đã gửi hướng dẫn đặt lại mật khẩu."
          : "Password reset instructions sent.",
        "info"
      );
    } catch {
      setError(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        return;
      }
      setStep("done");
      showToast(
        locale === "vi"
          ? "Đặt lại mật khẩu thành công!"
          : "Password reset successfully!",
        "success"
      );
    } catch {
      setError(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StoreShell>
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-cyan-400 flex items-center justify-center mx-auto mb-3">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {step === "reset" ? t.auth.resetTitle : t.auth.forgotTitle}
            </h1>
          </div>

          {step === "forgot" && (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-xs text-slate-500 text-center">
                {locale === "vi"
                  ? "Nhập email đăng ký tài khoản HTechGear để nhận mã đặt lại mật khẩu."
                  : "Enter your HTechGear email to receive a password reset token."}
              </p>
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
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
              {error && (
                <p className="text-xs text-rose-600 font-medium">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading ? t.common.loading : t.auth.sendResetBtn}
              </button>
              <button
                type="button"
                onClick={() => setStep("reset")}
                className="w-full text-xs text-indigo-600 hover:underline cursor-pointer"
              >
                {locale === "vi"
                  ? "Đã có mã đặt lại mật khẩu?"
                  : "Already have a reset token?"}
              </button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handleReset} className="space-y-4">
              {sandboxTokenHint && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Sandbox Mode Token:</strong>{" "}
                  <span className="font-mono break-all">{sandboxTokenHint}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Reset Token
                </label>
                <input
                  required
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {locale === "vi" ? "Mật khẩu mới" : "New Password"}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    minLength={6}
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
              {error && (
                <p className="text-xs text-rose-600 font-medium">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading ? t.common.loading : t.auth.resetBtn}
              </button>
            </form>
          )}

          {step === "done" && (
            <div className="text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <p className="text-sm text-slate-600">
                {locale === "vi"
                  ? "Mật khẩu đã được cập nhật. Bạn có thể đăng nhập bằng mật khẩu mới."
                  : "Your password has been updated. You can now sign in."}
              </p>
              <Link
                href="/tai-khoan/dang-nhap"
                className="inline-block px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold"
              >
                {t.auth.loginBtn}
              </Link>
            </div>
          )}

          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              href="/tai-khoan/dang-nhap"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {locale === "vi" ? "Quay lại đăng nhập" : "Back to Sign In"}
            </Link>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
