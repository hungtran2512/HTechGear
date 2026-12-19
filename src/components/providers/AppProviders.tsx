"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_LOCALE, Dictionary, getDictionary, Locale } from "@/lib/i18n";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "ADMIN" | "STAFF" | "CUSTOMER" | string;
  isDemo: boolean;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  sku: string;
  nameVi: string;
  nameEn: string;
  price: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  brandName?: string;
  stock: number;
  quantity: number;
  isDemo?: boolean;
}

export interface NavCategory {
  slug: string;
  nameVi: string;
  nameEn: string;
}

const DEFAULT_NAV_CATEGORIES: NavCategory[] = [
  { slug: "mouse", nameVi: "Chuột", nameEn: "Gaming & Pro Mice" },
  { slug: "keyboard", nameVi: "Bàn phím cơ", nameEn: "Mechanical Keyboards" },
  { slug: "headset", nameVi: "Tai nghe", nameEn: "Headsets & Audio" },
  { slug: "mousepad", nameVi: "Lót chuột", nameEn: "Mousepads" },
  { slug: "microphone", nameVi: "Micro", nameEn: "Microphones" },
  { slug: "webcam", nameVi: "Webcam", nameEn: "Webcams" },
  { slug: "speaker", nameVi: "Loa", nameEn: "Speakers" },
  { slug: "monitor", nameVi: "Màn hình", nameEn: "Monitors" },
  { slug: "stand-mount", nameVi: "Giá đỡ & Tay nâng", nameEn: "Stands & Mounts" },
  { slug: "usb-hub", nameVi: "Hub & Cáp kết nối", nameEn: "USB Hubs & Cables" },
  { slug: "gamepad", nameVi: "Tay cầm chơi game", nameEn: "Gamepads" },
];

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface AppContextValue {
  // Language
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
  // Auth
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  // Cached navigation categories
  categories: NavCategory[];
  // Toast
  showToast: (message: string, type?: ToastItem["type"]) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_STORAGE_KEY = "htechgear_cart_v1";
const LOCALE_STORAGE_KEY = "htechgear_locale_v1";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [categories, setCategories] = useState<NavCategory[]>(DEFAULT_NAV_CATEGORIES);

  // Hydrate locale & cart from localStorage
  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "vi" || savedLocale === "en") {
        setLocaleState(savedLocale);
        document.documentElement.lang = savedLocale;
      }
    } catch {
      // ignore storage errors
    }

    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setCartHydrated(true);
    }
  }, []);

  // Persist cart to localStorage
  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, cartHydrated]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      document.cookie = `htechgear_locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
    } catch {
      // ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "vi" ? "en" : "vi");
  }, [locale, setLocale]);

  const showToast = useCallback((message: string, type: ToastItem["type"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      setAuthLoading(true);
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = await res.json();
      const nextUser = data.user ?? null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  // Fetch categories once per session for Header & navigation
  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.categories) && data.categories.length > 0) {
          setCategories(
            data.categories.map((c: NavCategory) => ({
              slug: c.slug,
              nameVi: c.nameVi,
              nameEn: c.nameEn,
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore network error
    } finally {
      setUser(null);
      showToast(
        locale === "vi" ? "Đã đăng xuất tài khoản." : "Signed out successfully.",
        "info"
      );
    }
  }, [locale, showToast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      if (item.stock <= 0) {
        showToast(
          locale === "vi" ? "Sản phẩm hiện đang hết hàng." : "This product is out of stock.",
          "error"
        );
        return;
      }
      const safeQty = Math.max(1, Math.min(quantity, item.stock));
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.productId === item.productId);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(updated[idx].quantity + safeQty, item.stock);
          updated[idx] = { ...updated[idx], ...item, quantity: nextQty };
          return updated;
        }
        return [...prev, { ...item, quantity: safeQty }];
      });
      showToast(
        locale === "vi"
          ? `Đã thêm "${item.nameVi}" vào giỏ hàng`
          : `Added "${item.nameEn}" to cart`,
        "success"
      );
    },
    [locale, showToast]
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const clamped = Math.min(Math.max(0, quantity), Math.max(1, item.stock));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (acc, item) => acc + (item.salePrice ?? item.price) * item.quantity,
        0
      ),
    [cart]
  );

  const t = useMemo(() => getDictionary(locale), [locale]);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t,
      user,
      authLoading,
      refreshUser,
      logout,
      setUser,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      categories,
      showToast,
    }),
    [
      locale,
      setLocale,
      toggleLocale,
      t,
      user,
      authLoading,
      refreshUser,
      logout,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      categories,
      showToast,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {/* Toast Notifications */}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl px-4 py-3 shadow-xl border text-sm font-medium backdrop-blur-md transition-all ${
              toast.type === "success"
                ? "bg-[#0F172A]/95 border-emerald-500/40 text-slate-50"
                : toast.type === "error"
                ? "bg-[#0F172A]/95 border-rose-500/40 text-slate-50"
                : "bg-[#0F172A]/95 border-cyan-500/40 text-slate-50"
            }`}
          >
            {toast.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            {toast.type === "error" && (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            {toast.type === "info" && (
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProviders");
  }
  return ctx;
}
