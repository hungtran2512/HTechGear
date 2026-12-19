"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Locale, getDictionary } from "@/lib/i18n";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "ADMIN" | "STAFF" | "CUSTOMER" | string;
  isDemo: boolean;
  createdAt?: string;
}

interface AdminContextValue {
  user: AdminUser | null;
  loading: boolean;
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: (vi: string, en: string) => string;
  dict: ReturnType<typeof getDictionary>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const LOCALE_STORAGE_KEY = "htechgear_admin_locale";

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [locale, setLocaleState] = useState<Locale>("vi");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "vi" || saved === "en") {
        setLocaleState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, loc);
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setUser(null);
    window.location.href = "/tai-khoan/dang-nhap?redirect=/admin";
  }, []);

  const t = useCallback(
    (vi: string, en: string) => (locale === "vi" ? vi : en),
    [locale]
  );

  const dict = getDictionary(locale);

  return (
    <AdminContext.Provider
      value={{
        user,
        loading,
        locale,
        setLocale,
        t,
        dict,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return ctx;
}
