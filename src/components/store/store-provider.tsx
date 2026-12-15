"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { Coupon, Product, UiStrings } from "@/lib/schema";
import { evaluateCoupon } from "@/lib/store-utils";

export type CartItem = {
  slug: string;
  sku: string;
  title: string;
  price: number;
  image: string;
  imageAlt: string;
  variantId: string;
  variantName: string;
  quantity: number;
};

type StoreContextValue = {
  items: CartItem[];
  wishlist: string[];
  couponCode: string | null;
  appliedCoupon: Coupon | null;
  subtotal: number;
  discount: number;
  cartCount: number;
  cartOpen: boolean;
  quickViewProduct: Product | null;
  storeUi: UiStrings["store"];
  coupons: Coupon[];
  storeContact: { businessName: string; phone: string; whatsapp: string };
  addToCart: (product: Product, variantId?: string, quantity?: number) => void;
  updateQuantity: (slug: string, variantId: string, quantity: number) => void;
  removeFromCart: (slug: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  applyCoupon: (code: string) => { ok: true } | { ok: false; reason: "not-found" | "min-order" };
  removeCoupon: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "wt_store_cart_v1";
const WISHLIST_KEY = "wt_store_wishlist_v1";
const COUPON_KEY = "wt_store_coupon_v1";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const emptySubscribe = () => () => {};

export function StoreProvider({
  children,
  storeUi,
  coupons,
  storeContact,
}: {
  children: ReactNode;
  storeUi: UiStrings["store"];
  coupons: Coupon[];
  storeContact: { businessName: string; phone: string; whatsapp: string };
}) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [rawItems, setItems] = useState<CartItem[]>(() => readJson<CartItem[]>(CART_KEY, []));
  const [rawWishlist, setWishlist] = useState<string[]>(() => readJson<string[]>(WISHLIST_KEY, []));
  const [rawCouponCode, setCouponCode] = useState<string | null>(() => readJson<string | null>(COUPON_KEY, null));
  const items = hydrated ? rawItems : [];
  const wishlist = hydrated ? rawWishlist : [];
  const couponCode = hydrated ? rawCouponCode : null;
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(rawItems));
    } catch {
      // ignore storage quota errors
    }
  }, [hydrated, rawItems]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(rawWishlist));
    } catch {
      // ignore
    }
  }, [hydrated, rawWishlist]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (rawCouponCode) window.localStorage.setItem(COUPON_KEY, JSON.stringify(rawCouponCode));
      else window.localStorage.removeItem(COUPON_KEY);
    } catch {
      // ignore
    }
  }, [hydrated, rawCouponCode]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const couponEval = useMemo(() => {
    if (!couponCode) return null;
    return evaluateCoupon(couponCode, subtotal, coupons);
  }, [couponCode, subtotal, coupons]);

  const appliedCoupon = couponEval && couponEval.valid ? couponEval.coupon : null;
  const discount = couponEval && couponEval.valid ? couponEval.discount : 0;

  const cartCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const addToCart = useCallback((product: Product, variantId?: string, quantity = 1) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const primaryImg = product.images[0];
    if (!variant || !primaryImg || !product.inStock) return;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.slug === product.slug && i.variantId === variant.id);
      if (idx >= 0) {
        const next = [...prev];
        const existing = next[idx];
        if (!existing) return prev;
        next[idx] = { ...existing, quantity: existing.quantity + quantity };
        return next;
      }
      return [
        ...prev,
        {
          slug: product.slug,
          sku: product.sku,
          title: product.title,
          price: product.price,
          image: primaryImg.src,
          imageAlt: primaryImg.alt,
          variantId: variant.id,
          variantName: `${variant.name} (${variant.drapeOption})`,
          quantity,
        },
      ];
    });
    setCartOpen(true);
  }, []);

  const updateQuantity = useCallback((slug: string, variantId: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => !(i.slug === slug && i.variantId === variantId))
        : prev.map((i) => (i.slug === slug && i.variantId === variantId ? { ...i, quantity } : i)),
    );
  }, []);

  const removeFromCart = useCallback((slug: string, variantId: string) => {
    setItems((prev) => prev.filter((i) => !(i.slug === slug && i.variantId === variantId)));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode(null);
  }, []);

  const toggleWishlist = useCallback((slug: string) => {
    setWishlist((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }, []);

  const isWishlisted = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const applyCoupon = useCallback(
    (code: string) => {
      const res = evaluateCoupon(code, subtotal, coupons);
      if (res.valid) {
        setCouponCode(res.coupon.code);
        return { ok: true as const };
      }
      return { ok: false as const, reason: res.reason };
    },
    [subtotal, coupons],
  );

  const removeCoupon = useCallback(() => setCouponCode(null), []);

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      wishlist,
      couponCode,
      appliedCoupon,
      subtotal,
      discount,
      cartCount,
      cartOpen,
      quickViewProduct,
      storeUi,
      coupons,
      storeContact,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      openQuickView: (product) => setQuickViewProduct(product),
      closeQuickView: () => setQuickViewProduct(null),
      applyCoupon,
      removeCoupon,
    }),
    [
      items,
      wishlist,
      couponCode,
      appliedCoupon,
      subtotal,
      discount,
      cartCount,
      cartOpen,
      quickViewProduct,
      storeUi,
      coupons,
      storeContact,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      applyCoupon,
      removeCoupon,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
