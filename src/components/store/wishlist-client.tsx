"use client";

import Link from "next/link";

import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/ui/button";
import type { Product, Site } from "@/lib/schema";

import { ProductCard } from "./product-card";
import { useStore } from "./store-provider";

export function WishlistClient({
  products,
  copy,
}: {
  products: Product[];
  copy: Site["pages"]["wishlist"];
}) {
  const { wishlist } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.slug));

  if (savedProducts.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border bg-surface/60 p-10 text-center">
        <Icon name="heart" className="size-10 text-primary" />
        <h2 className="font-heading text-xl font-semibold">{copy.emptyTitle}</h2>
        <p className="text-sm text-muted-foreground">{copy.emptyMessage}</p>
        <Button asChild>
          <Link href={copy.emptyCta.href}>{copy.emptyCta.label}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {savedProducts.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}
