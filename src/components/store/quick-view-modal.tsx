"use client";

import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/primitives/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { productPath } from "@/lib/routes";
import { discountPercent, formatPrice, whatsappProductHref } from "@/lib/store-utils";
import { cn } from "@/lib/utils";

import { useStore } from "./store-provider";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart, storeUi, storeContact } = useStore();
  const [variantId, setVariantId] = useState("");

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const primaryImg = product.images[0];
  if (!primaryImg) return null;
  const activeVariant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const off = discountPercent(product.price, product.compareAtPrice);
  const waHref = whatsappProductHref(
    {
      businessName: storeContact.businessName,
      phone: storeContact.phone,
      whatsapp: storeContact.whatsapp,
      locale: storeUi.locale,
      currency: storeUi.currency,
    },
    product,
    activeVariant?.name,
    storeUi.whatsappProductTemplate,
  );

  return (
    <Dialog open={Boolean(quickViewProduct)} onOpenChange={(open) => (!open ? closeQuickView() : undefined)}>
      <DialogContent className="max-w-2xl overflow-hidden p-0">
        <div className="grid sm:grid-cols-2">
          <div className="relative aspect-[3/4] bg-muted">
            <img
              src={primaryImg.src}
              alt={primaryImg.alt}
              className="size-full object-cover"
            />
            {product.badge ? (
              <Badge className="absolute top-3 left-3">{product.badge}</Badge>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 p-6">
            <DialogHeader className="text-left">
              <p className="text-xs font-medium tracking-wide text-highlight uppercase">
                {product.weave} · {product.fabric}
              </p>
              <DialogTitle className="font-heading text-xl">{product.title}</DialogTitle>
              <DialogDescription>{product.subtitle}</DialogDescription>
            </DialogHeader>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">
                {formatPrice(product.price, storeUi.locale, storeUi.currency)}
              </span>
              {product.compareAtPrice ? (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.compareAtPrice, storeUi.locale, storeUi.currency)}
                </span>
              ) : null}
              {off ? (
                <Badge variant="secondary">
                  -{off}
                  {storeUi.savePercentLabel}
                </Badge>
              ) : null}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">{storeUi.selectVariant}</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const active = v.id === activeVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors",
                        active ? "border-primary bg-accent font-medium" : "hover:bg-muted",
                      )}
                    >
                      <span
                        className="size-3 rounded-full border"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      <span>{v.name}</span>
                    </button>
                  );
                })}
              </div>
              {activeVariant ? (
                <p className="text-xs text-muted-foreground">{activeVariant.drapeOption}</p>
              ) : null}
            </div>

            <div className="mt-auto flex flex-col gap-2 pt-2">
              <Button
                type="button"
                disabled={!product.inStock}
                onClick={() => {
                  addToCart(product, activeVariant?.id, 1);
                  closeQuickView();
                }}
              >
                <Icon name="shopping-bag" className="mr-2 size-4" />
                {product.inStock ? storeUi.addToCart : storeUi.outOfStock}
              </Button>

              <Button asChild variant="outline" className="border-whatsapp/40 text-whatsapp hover:bg-whatsapp/10">
                <a href={waHref} target="_blank" rel="noopener noreferrer">
                  <Icon name="message" className="mr-2 size-4" />
                  {storeUi.askWhatsapp}
                </a>
              </Button>

              <Button asChild variant="ghost" size="sm" onClick={closeQuickView}>
                <Link href={productPath(product.slug)}>{storeUi.viewDetails}</Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
