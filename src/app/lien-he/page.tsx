"use client";

import React, { useState } from "react";
import {
  Send,
  CheckCircle2,
  Clock,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StoreShell } from "@/components/storefront/StoreShell";

export default function ContactPage() {
  const { locale, t, showToast } = useApp();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          subject: form.subject,
          message: form.message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        return;
      }
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      showToast(
        locale === "vi"
          ? "Đã gửi yêu cầu hỗ trợ thành công!"
          : "Your inquiry has been sent!",
        "success"
      );
    } catch {
      setError(t.common.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StoreShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {locale === "vi"
              ? "Liên hệ hỗ trợ HTechGear"
              : "Contact HTechGear Support"}
          </h1>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            {locale === "vi"
              ? "Gửi câu hỏi về tư vấn chọn gear, kiểm tra đơn hàng hoặc yêu cầu bảo hành. Đội ngũ kỹ thuật sẽ phản hồi qua email trong thời gian sớm nhất."
              : "Send us your product questions, order inquiries, or warranty requests. Our technical team will reply via email promptly."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Online Support Channels Info (No public phone or street address) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#0F172A] text-white rounded-3xl p-6 border border-slate-800 space-y-5">
              <div className="flex items-start gap-3">
                <MessageSquareText className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-base font-bold">
                    {locale === "vi"
                      ? "Trung tâm Hỗ trợ Trực tuyến"
                      : "Online Support Desk"}
                  </h2>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {locale === "vi"
                      ? "Mọi yêu cầu được tiếp nhận và theo dõi qua hệ thống ticket trực tuyến để đảm bảo phản hồi nhanh và chính xác."
                      : "All inquiries are logged through our online support desk for fast, traceable technical assistance."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-800">
                <Clock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold">
                    {locale === "vi" ? "Thời gian phản hồi" : "Support Hours"}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    {locale === "vi"
                      ? "Thứ 2 – Chủ nhật: 08:30 – 21:30 (GMT+7)"
                      : "Monday – Sunday: 08:30 – 21:30 (GMT+7)"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-800">
                <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold">
                    {locale === "vi"
                      ? "Hỗ trợ Bảo hành & Đổi trả"
                      : "Warranty & Returns"}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    {locale === "vi"
                      ? "Vui lòng đính kèm mã đơn hàng (HTG-...) trong nội dung để được xử lý ưu tiên."
                      : "Please include your order code (HTG-...) in the message for priority handling."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {locale === "vi"
                    ? "Cảm ơn bạn đã liên hệ!"
                    : "Thank you for reaching out!"}
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  {locale === "vi"
                    ? "Chúng tôi đã ghi nhận yêu cầu của bạn và sẽ phản hồi qua email trong thời gian sớm nhất."
                    : "We have received your message and will respond to your email shortly."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                >
                  {locale === "vi" ? "Gửi yêu cầu khác" : "Send another message"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.auth.fullName} *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.auth.email} *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.auth.phone} ({locale === "vi" ? "tùy chọn" : "optional"})
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {locale === "vi" ? "Chủ đề *" : "Subject *"}
                    </label>
                    <input
                      required
                      type="text"
                      value={form.subject}
                      onChange={(e) =>
                        setForm({ ...form, subject: e.target.value })
                      }
                      placeholder={
                        locale === "vi"
                          ? "Tư vấn sản phẩm / Bảo hành / Đơn hàng..."
                          : "Product advice / Warranty / Order..."
                      }
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {locale === "vi" ? "Nội dung *" : "Message *"}
                  </label>
                  <textarea
                    required
                    minLength={10}
                    rows={5}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {error && (
                  <p className="text-xs text-rose-600 font-medium">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? t.common.loading
                      : locale === "vi"
                      ? "Gửi yêu cầu"
                      : "Send Message"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
