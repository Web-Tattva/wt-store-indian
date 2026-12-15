"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/store-utils";
import { cn } from "@/lib/utils";

import { useStore } from "./store-provider";

type DeliveryMethod = "standard" | "express" | "pickup";
type PaymentMethod = "upi" | "card" | "cod";

export function CheckoutClient({ orderPrefix }: { orderPrefix: string }) {
  const router = useRouter();
  const { items, subtotal, discount, appliedCoupon, clearCart, storeUi } = useStore();
  const c = storeUi.checkout;

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [payment, setPayment] = useState<PaymentMethod>("upi");
  const [submitting, setSubmitting] = useState(false);

  const shippingFee =
    delivery === "pickup"
      ? 0
      : delivery === "express"
        ? storeUi.expressShippingFee
        : subtotal >= storeUi.freeShippingThreshold
          ? 0
          : storeUi.standardShippingFee;

  const total = Math.max(0, subtotal - discount + shippingFee);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border bg-surface/60 p-10 text-center">
        <Icon name="shopping-bag" className="size-10 text-primary" />
        <h2 className="font-heading text-xl font-semibold">{storeUi.cart.emptyTitle}</h2>
        <p className="text-sm text-muted-foreground">{storeUi.cart.emptyMessage}</p>
        <Button asChild>
          <Link href="/shop">{storeUi.cart.shopCta}</Link>
        </Button>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const ref = `${orderPrefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const methodLabel =
      payment === "upi" ? c.upiLabel : payment === "card" ? c.cardLabel : c.codLabel;
    setTimeout(() => {
      clearCart();
      router.push(`/order-success?ref=${encodeURIComponent(ref)}&method=${encodeURIComponent(methodLabel)}`);
    }, 350);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        {/* 1. Address */}
        <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
          <h2 className="font-heading text-xl font-semibold">{c.addressTitle}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="co-name">{c.fullName}</Label>
              <Input id="co-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-phone">{c.phone}</Label>
              <Input id="co-phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="co-email">{c.email}</Label>
              <Input id="co-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="co-street">{c.street}</Label>
              <Input id="co-street" required value={street} onChange={(e) => setStreet(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-city">{c.city}</Label>
              <Input id="co-city" required value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-state">{c.state}</Label>
              <Input id="co-state" required value={stateName} onChange={(e) => setStateName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-pin">{c.pincode}</Label>
              <Input
                id="co-pin"
                required
                pattern="[0-9]{6}"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* 2. Delivery */}
        <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
          <h2 className="font-heading text-xl font-semibold">{c.deliveryTitle}</h2>
          <div className="grid gap-3">
            {[
              {
                id: "standard" as const,
                label: c.standardLabel,
                eta: c.standardEta,
                fee: subtotal >= storeUi.freeShippingThreshold ? 0 : storeUi.standardShippingFee,
              },
              {
                id: "express" as const,
                label: c.expressLabel,
                eta: c.expressEta,
                fee: storeUi.expressShippingFee,
              },
              {
                id: "pickup" as const,
                label: c.pickupLabel,
                eta: c.pickupEta,
                fee: 0,
              },
            ].map((opt) => (
              <label
                key={opt.id}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-colors",
                  delivery === opt.id ? "border-primary bg-accent" : "hover:bg-muted/50",
                )}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={delivery === opt.id}
                    onChange={() => setDelivery(opt.id)}
                    className="accent-primary"
                  />
                  <span>
                    <span className="block text-sm font-semibold">{opt.label}</span>
                    <span className="block text-xs text-muted-foreground">{opt.eta}</span>
                  </span>
                </span>
                <span className="text-sm font-semibold">
                  {opt.fee === 0
                    ? storeUi.cart.freeLabel
                    : formatPrice(opt.fee, storeUi.locale, storeUi.currency)}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* 3. Payment */}
        <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-xs">
          <h2 className="font-heading text-xl font-semibold">{c.paymentTitle}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { id: "upi" as const, label: c.upiLabel, note: c.upiNote, icon: "zap" as const },
              { id: "card" as const, label: c.cardLabel, note: c.cardNote, icon: "credit-card" as const },
              { id: "cod" as const, label: c.codLabel, note: c.codNote, icon: "indian-rupee" as const },
            ].map((opt) => (
              <label
                key={opt.id}
                className={cn(
                  "flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-colors",
                  payment === opt.id ? "border-primary bg-accent" : "hover:bg-muted/50",
                )}
              >
                <div className="flex items-center justify-between">
                  <Icon name={opt.icon} className="size-5 text-primary" />
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === opt.id}
                    onChange={() => setPayment(opt.id)}
                    className="accent-primary"
                  />
                </div>
                <span className="text-sm font-semibold">{opt.label}</span>
                <span className="text-xs text-muted-foreground">{opt.note}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{c.demoNotice}</p>
        </section>
      </div>

      {/* Summary */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 space-y-4 rounded-2xl border bg-surface/60 p-6 shadow-xs">
          <h2 className="font-heading text-xl font-semibold">{c.summaryTitle}</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={`${item.slug}-${item.variantId}`} className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3">
                  <img src={item.image} alt={item.imageAlt} className="size-12 rounded-md border object-cover" />
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold">
                  {formatPrice(item.price * item.quantity, storeUi.locale, storeUi.currency)}
                </span>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>{storeUi.cart.subtotal}</span>
              <span>{formatPrice(subtotal, storeUi.locale, storeUi.currency)}</span>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-success">
                <span>
                  {storeUi.cart.discount} ({appliedCoupon?.code})
                </span>
                <span>-{formatPrice(discount, storeUi.locale, storeUi.currency)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-muted-foreground">
              <span>{storeUi.cart.shipping}</span>
              <span>
                {shippingFee === 0
                  ? storeUi.cart.freeLabel
                  : formatPrice(shippingFee, storeUi.locale, storeUi.currency)}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>{storeUi.cart.total}</span>
              <span>{formatPrice(total, storeUi.locale, storeUi.currency)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" disabled={submitting} className="w-full">
            {submitting ? c.processing : c.placeOrder}
          </Button>
        </div>
      </aside>
    </form>
  );
}
