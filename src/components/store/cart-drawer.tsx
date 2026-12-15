"use client";

import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { productPath } from "@/lib/routes";
import { formatPrice } from "@/lib/store-utils";

import { useStore } from "./store-provider";

export function CartDrawer() {
  const {
    items,
    subtotal,
    discount,
    appliedCoupon,
    cartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    storeUi,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const shippingFee =
    subtotal === 0 || subtotal >= storeUi.freeShippingThreshold ? 0 : storeUi.standardShippingFee;
  const total = Math.max(0, subtotal - discount + shippingFee);
  const freeShipRemaining = Math.max(0, storeUi.freeShippingThreshold - subtotal);

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    if (res.ok) {
      setCouponFeedback({ ok: true, text: storeUi.cart.couponApplied });
      setCouponInput("");
    } else {
      setCouponFeedback({
        ok: false,
        text: res.reason === "min-order" ? storeUi.cart.couponMinOrder : storeUi.cart.couponInvalid,
      });
    }
  }

  return (
    <Sheet open={cartOpen} onOpenChange={(open) => (!open ? closeCart() : undefined)}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="font-heading text-xl">{storeUi.cart.title}</SheetTitle>
          <SheetDescription className="text-xs">{storeUi.cart.freeShippingNote}</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-surface text-primary">
              <Icon name="shopping-bag" className="size-7" />
            </div>
            <div>
              <p className="font-heading text-lg font-semibold">{storeUi.cart.emptyTitle}</p>
              <p className="mt-1 text-sm text-muted-foreground">{storeUi.cart.emptyMessage}</p>
            </div>
            <Button asChild onClick={closeCart}>
              <Link href="/shop">{storeUi.cart.shopCta}</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Free shipping progress */}
            <div className="bg-surface px-4 py-2.5 text-xs">
              {freeShipRemaining === 0 ? (
                <p className="flex items-center gap-1.5 font-medium text-success">
                  <Icon name="circle-check" className="size-4" />
                  {storeUi.cart.freeShippingNote}
                </p>
              ) : (
                <p className="text-muted-foreground">
                  Add{" "}
                  <strong className="text-foreground">
                    {formatPrice(freeShipRemaining, storeUi.locale, storeUi.currency)}
                  </strong>{" "}
                  more for {storeUi.cart.freeLabel} shipping
                </p>
              )}
            </div>

            {/* Cart items */}
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {items.map((item) => (
                <div key={`${item.slug}-${item.variantId}`} className="flex gap-3 border-b pb-4">
                  <Link
                    href={productPath(item.slug)}
                    onClick={closeCart}
                    className="size-20 shrink-0 overflow-hidden rounded-md border bg-muted"
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className="size-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={productPath(item.slug)}
                          onClick={closeCart}
                          className="font-heading text-sm font-semibold hover:text-primary"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">{item.variantName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.slug, item.variantId)}
                        aria-label={storeUi.cart.remove}
                        className="p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Icon name="trash-2" className="size-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center rounded-md border">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.slug, item.variantId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex size-8 items-center justify-center hover:bg-muted"
                        >
                          <Icon name="minus" className="size-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.slug, item.variantId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex size-8 items-center justify-center hover:bg-muted"
                        >
                          <Icon name="plus" className="size-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold">
                        {formatPrice(item.price * item.quantity, storeUi.locale, storeUi.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon + totals */}
            <SheetFooter className="flex-col gap-3 border-t bg-surface/60 p-4">
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-md border border-success/30 bg-success/10 px-3 py-2 text-xs">
                  <span className="font-medium text-success">
                    <Icon name="tag" className="mr-1.5 inline size-3.5" />
                    {appliedCoupon.code} — {appliedCoupon.description}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      setCouponFeedback(null);
                    }}
                    className="font-medium underline"
                  >
                    {storeUi.cart.removeCoupon}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                  <div className="flex gap-2">
                    <Input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={storeUi.cart.couponPlaceholder}
                      aria-label={storeUi.cart.couponLabel}
                      className="h-9 bg-background text-xs uppercase"
                    />
                    <Button type="submit" variant="secondary" size="sm" className="h-9 shrink-0">
                      {storeUi.cart.applyCoupon}
                    </Button>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {couponFeedback ? (
                      <span className={couponFeedback.ok ? "text-success" : "text-destructive"}>
                        {couponFeedback.text}
                      </span>
                    ) : (
                      storeUi.cart.couponHint
                    )}
                  </p>
                </form>
              )}

              <Separator />

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>{storeUi.cart.subtotal}</span>
                  <span>{formatPrice(subtotal, storeUi.locale, storeUi.currency)}</span>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between text-success">
                    <span>{storeUi.cart.discount}</span>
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
                <div className="flex justify-between pt-1 text-base font-bold text-foreground">
                  <span>{storeUi.cart.total}</span>
                  <span>{formatPrice(total, storeUi.locale, storeUi.currency)}</span>
                </div>
              </div>

              <Button asChild size="lg" className="w-full" onClick={closeCart}>
                <Link href="/checkout">{storeUi.cart.proceedCheckout}</Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
