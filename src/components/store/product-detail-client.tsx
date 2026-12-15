"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Icon } from "@/components/primitives/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Product, SizeChart } from "@/lib/schema";
import { discountPercent, formatPrice, whatsappProductHref } from "@/lib/store-utils";
import { cn } from "@/lib/utils";

import { SizeChartModal } from "./size-chart-modal";
import { useStore } from "./store-provider";

export function ProductDetailClient({
  product,
  sizeChart,
}: {
  product: Product;
  sizeChart: SizeChart;
}) {
  const router = useRouter();
  const { storeUi, storeContact, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [added, setAdded] = useState(false);

  const activeVariant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const off = discountPercent(product.price, product.compareAtPrice);
  const saved = isWishlisted(product.slug);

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

  function handleAddToCart() {
    addToCart(product, activeVariant?.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  function handleBuyNow() {
    addToCart(product, activeVariant?.id, 1);
    router.push("/checkout");
  }

  return (
    <div className="space-y-6">
      {/* Price & Stock */}
      <div className="space-y-2 border-b pb-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-bold text-foreground">
            {formatPrice(product.price, storeUi.locale, storeUi.currency)}
          </span>
          {product.compareAtPrice ? (
            <span className="text-lg text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice, storeUi.locale, storeUi.currency)}
            </span>
          ) : null}
          {off ? (
            <Badge variant="secondary" className="text-xs">
              -{off}
              {storeUi.savePercentLabel}
            </Badge>
          ) : null}
        </div>
        <p className={cn("text-xs font-medium", product.inStock ? "text-success" : "text-destructive")}>
          {product.inStock ? storeUi.inStock : storeUi.outOfStock}
        </p>
      </div>

      {/* Variant Picker */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">{storeUi.selectVariant}</span>
          <SizeChartModal sizeChart={sizeChart} buttonLabel={storeUi.sizeChartButton} />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {product.variants.map((v) => {
            const active = v.id === activeVariant?.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                  active ? "border-primary bg-accent" : "hover:bg-muted/60",
                )}
              >
                <span
                  className="size-6 shrink-0 rounded-full border shadow-xs"
                  style={{ backgroundColor: v.colorHex }}
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{v.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{v.drapeOption}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Button
            type="button"
            size="lg"
            disabled={!product.inStock}
            onClick={handleAddToCart}
            className="flex-1"
          >
            <Icon name={added ? "check" : "shopping-bag"} className="mr-2 size-4" />
            {!product.inStock ? storeUi.outOfStock : added ? storeUi.addedToCart : storeUi.addToCart}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => toggleWishlist(product.slug)}
            aria-label={saved ? storeUi.wishlistRemove : storeUi.wishlistAdd}
            aria-pressed={saved}
            className="px-4"
          >
            <Icon name="heart" className={cn("size-5", saved && "fill-primary text-primary")} />
          </Button>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          disabled={!product.inStock}
          onClick={handleBuyNow}
          className="w-full"
        >
          {storeUi.buyNow}
        </Button>

        <Button
          asChild
          variant="outline"
          size="lg"
          className="w-full border-whatsapp/40 text-whatsapp hover:bg-whatsapp/10"
        >
          <a href={waHref} target="_blank" rel="noopener noreferrer">
            <Icon name="message" className="mr-2 size-4" />
            {storeUi.askWhatsapp}
          </a>
        </Button>
      </div>
    </div>
  );
}
