import type { Coupon, Product } from "./schema";

/** Format an integer amount in INR (or configured currency) using Intl.NumberFormat. */
export function formatPrice(amount: number, locale = "en-IN", currency = "INR"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function discountPercent(price: number, compareAtPrice?: number): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function evaluateCoupon(
  code: string,
  subtotal: number,
  coupons: Coupon[],
): { valid: true; coupon: Coupon; discount: number } | { valid: false; reason: "not-found" | "min-order" } {
  const normalized = code.trim().toUpperCase();
  const coupon = coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
  if (!coupon) return { valid: false, reason: "not-found" };
  if (subtotal < coupon.minOrder) return { valid: false, reason: "min-order" };

  const raw = coupon.type === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  const capped = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  return { valid: true, coupon, discount: Math.min(subtotal, Math.round(capped)) };
}

export function whatsappProductHref(
  store: { businessName: string; phone: string; whatsapp: string; locale: string; currency: string },
  product: Pick<Product, "title" | "sku" | "price">,
  variantName?: string,
  template?: string,
): string {
  const number = (store.whatsapp || store.phone).replace(/[^\d]/g, "");
  const formattedPrice = formatPrice(product.price, store.locale, store.currency);
  const variantText = variantName ? ` (${variantName})` : "";
  const msg = (
    template ??
    "Namaste {{business}}, I would like to enquire about {{title}}{{variant}} (SKU: {{sku}}, {{price}})."
  )
    .replaceAll("{{business}}", store.businessName)
    .replaceAll("{{title}}", product.title)
    .replaceAll("{{variant}}", variantText)
    .replaceAll("{{sku}}", product.sku)
    .replaceAll("{{price}}", formattedPrice);

  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
}
