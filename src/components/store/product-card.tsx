"use client";

import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/primitives/icon";
import { productPath } from "@/lib/routes";
import type { Product } from "@/lib/schema";
import { discountPercent, formatPrice } from "@/lib/store-utils";
import { cn } from "@/lib/utils";

import { useStore } from "./store-provider";

type ProductCardProps = {
  product: Product;
  priority?: boolean;
};

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { storeUi, addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? "");
  const [addedFeedback, setAddedFeedback] = useState(false);

  const primaryImg = product.images[0];
  const hoverImg = product.images[1] ?? primaryImg;
  if (!primaryImg || !hoverImg) return null;
  const off = discountPercent(product.price, product.compareAtPrice);
  const saved = isWishlisted(product.slug);

  function handleAdd() {
    addToCart(product, selectedVariantId, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* Image container with hover image swap */}
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <Link href={productPath(product.slug)} className="block size-full" aria-label={product.title}>
          <img
            src={primaryImg.src}
            alt={primaryImg.alt}
            width={primaryImg.width}
            height={primaryImg.height}
            loading={priority ? "eager" : "lazy"}
            className="size-full object-cover transition-opacity duration-500 group-hover:opacity-0"
          />
          <img
            src={hoverImg.src}
            alt={hoverImg.alt}
            width={hoverImg.width}
            height={hoverImg.height}
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
        </Link>

        {/* Top badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge ? (
            <Badge className="bg-primary text-primary-foreground shadow-sm">{product.badge}</Badge>
          ) : null}
          {off ? (
            <Badge variant="secondary" className="bg-background/95 text-foreground shadow-sm">
              -{off}
              {storeUi.savePercentLabel}
            </Badge>
          ) : null}
        </div>

        {/* Wishlist heart button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.slug)}
          aria-label={saved ? storeUi.wishlistRemove : storeUi.wishlistAdd}
          aria-pressed={saved}
          className={cn(
            "absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full border bg-background/95 transition-colors hover:bg-background",
            saved ? "text-primary" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon name="heart" className={cn("size-4", saved && "fill-current")} />
        </button>

        {/* Quick View bar */}
        <div className="absolute inset-x-3 bottom-3 flex gap-2 md:translate-y-2 md:opacity-0 md:transition-all md:duration-300 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => openQuickView(product)}
            className="h-9 flex-1 bg-background/95 text-xs font-medium shadow-sm hover:bg-background"
          >
            <Icon name="zoom-in" className="mr-1.5 size-3.5" />
            {storeUi.quickView}
          </Button>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate font-medium text-highlight">{product.weave}</span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Icon name="star" className="size-3.5 fill-highlight text-highlight" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="font-heading text-base leading-snug font-semibold">
          <Link href={productPath(product.slug)} className="hover:text-primary">
            {product.title}
          </Link>
        </h3>

        <p className="line-clamp-2 text-xs text-muted-foreground">{product.subtitle}</p>

        {/* Inline variant swatch picker */}
        {product.variants.length > 0 ? (
          <div className="flex items-center gap-2 pt-0.5">
            {product.variants.map((v) => {
              const active = v.id === selectedVariantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  title={v.name}
                  aria-label={v.name}
                  aria-pressed={active}
                  className={cn(
                    "size-5 rounded-full border transition-transform",
                    active ? "scale-110 ring-2 ring-primary ring-offset-2 ring-offset-card" : "opacity-80 hover:opacity-100",
                  )}
                  style={{ backgroundColor: v.colorHex }}
                />
              );
            })}
          </div>
        ) : null}

        {/* Price + Add to Bag */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-base font-bold text-foreground">
              {formatPrice(product.price, storeUi.locale, storeUi.currency)}
            </span>
            {product.compareAtPrice ? (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice, storeUi.locale, storeUi.currency)}
              </span>
            ) : null}
          </div>

          <Button
            type="button"
            size="sm"
            disabled={!product.inStock}
            onClick={handleAdd}
            className="h-9 shrink-0 px-3 text-xs"
          >
            <Icon name={addedFeedback ? "check" : "shopping-bag"} className="mr-1.5 size-3.5" />
            {!product.inStock
              ? storeUi.outOfStock
              : addedFeedback
                ? storeUi.addedToCart
                : storeUi.addToCart}
          </Button>
        </div>
      </div>
    </article>
  );
}
