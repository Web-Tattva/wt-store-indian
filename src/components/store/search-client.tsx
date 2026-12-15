"use client";

import { useMemo, useState } from "react";

import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Product, Site } from "@/lib/schema";

import { ProductCard } from "./product-card";

export function SearchClient({
  products,
  copy,
}: {
  products: Product[];
  copy: Site["pages"]["search"];
}) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.weave.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q),
    );
  }, [products, query]);

  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl space-y-3">
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            aria-label={copy.placeholder}
            className="h-12 pl-10 text-base"
          />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {copy.suggestions.map((tag) => (
            <Button
              key={tag}
              type="button"
              variant={query.toLowerCase() === tag.toLowerCase() ? "default" : "outline"}
              size="sm"
              onClick={() => setQuery(tag)}
              className="h-8 rounded-full text-xs"
            >
              {tag}
            </Button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border bg-surface/50 p-10 text-center">
          <Icon name="search" className="size-8 text-muted-foreground" />
          <h2 className="font-heading text-xl font-semibold">{copy.emptyTitle}</h2>
          <p className="text-sm text-muted-foreground">{copy.emptyMessage}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
