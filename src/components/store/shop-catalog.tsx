"use client";

import { useMemo, useState } from "react";

import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Collection, Product, UiStrings } from "@/lib/schema";

import { ProductCard } from "./product-card";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";
type PriceRangeKey = "all" | "under5k" | "mid" | "above15k";

const PAGE_SIZE = 6;

export function ShopCatalog({
  products,
  collections,
  filtersUi,
  initialCollection = "all",
}: {
  products: Product[];
  collections: Collection[];
  filtersUi: UiStrings["store"]["filters"];
  initialCollection?: string;
}) {
  const [collectionFilter, setCollectionFilter] = useState(initialCollection);
  const [fabricFilter, setFabricFilter] = useState("all");
  const [priceRange, setPriceRange] = useState<PriceRangeKey>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [page, setPage] = useState(1);

  const fabrics = useMemo(
    () => Array.from(new Set(products.map((p) => p.fabric))).sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (collectionFilter !== "all" && p.collection !== collectionFilter && !p.collections.includes(collectionFilter)) {
        return false;
      }
      if (fabricFilter !== "all" && p.fabric !== fabricFilter) return false;
      if (inStockOnly && !p.inStock) return false;
      if (priceRange === "under5k" && p.price >= 5000) return false;
      if (priceRange === "mid" && (p.price < 5000 || p.price > 15000)) return false;
      if (priceRange === "above15k" && p.price <= 15000) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, collectionFilter, fabricFilter, priceRange, inStockOnly, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function resetAll() {
    setCollectionFilter("all");
    setFabricFilter("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSort("featured");
    setPage(1);
  }

  return (
    <div className="space-y-8">
      {/* Filter & Sort toolbar */}
      <div className="grid gap-4 rounded-2xl border bg-surface/70 p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="filter-collection" className="text-xs font-semibold">
            {filtersUi.allCollections}
          </Label>
          <select
            id="filter-collection"
            value={collectionFilter}
            onChange={(e) => {
              setCollectionFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">{filtersUi.allCollections}</option>
            {collections.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-fabric" className="text-xs font-semibold">
            {filtersUi.allFabrics}
          </Label>
          <select
            id="filter-fabric"
            value={fabricFilter}
            onChange={(e) => {
              setFabricFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">{filtersUi.allFabrics}</option>
            {fabrics.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-price" className="text-xs font-semibold">
            {filtersUi.priceRange}
          </Label>
          <select
            id="filter-price"
            value={priceRange}
            onChange={(e) => {
              setPriceRange(e.target.value as PriceRangeKey);
              setPage(1);
            }}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">{filtersUi.allPrices}</option>
            <option value="under5k">{filtersUi.under5k}</option>
            <option value="mid">{filtersUi.mid5kTo15k}</option>
            <option value="above15k">{filtersUi.above15k}</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sort-products" className="text-xs font-semibold">
            {filtersUi.sortLabel}
          </Label>
          <select
            id="sort-products"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey);
              setPage(1);
            }}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="featured">{filtersUi.sortFeatured}</option>
            <option value="price-asc">{filtersUi.sortPriceAsc}</option>
            <option value="price-desc">{filtersUi.sortPriceDesc}</option>
            <option value="rating">{filtersUi.sortRating}</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1 lg:justify-end">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <Checkbox
              checked={inStockOnly}
              onCheckedChange={(v) => {
                setInStockOnly(Boolean(v));
                setPage(1);
              }}
            />
            {filtersUi.inStockOnly}
          </label>
          <Button type="button" variant="ghost" size="sm" onClick={resetAll} className="text-xs">
            {filtersUi.clearAll}
          </Button>
        </div>
      </div>

      {/* Count */}
      <p className="text-sm text-muted-foreground">
        {filtersUi.showingCount.replace("{count}", String(filtered.length))}
      </p>

      {/* Grid or Empty */}
      {paginated.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-surface/50 px-6 py-14 text-center">
          <Icon name="filter" className="size-8 text-muted-foreground" />
          <h2 className="font-heading text-xl font-semibold">{filtersUi.emptyTitle}</h2>
          <p className="max-w-md text-sm text-muted-foreground">{filtersUi.emptyMessage}</p>
          <Button type="button" onClick={resetAll}>
            {filtersUi.clearAll}
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((product, i) => (
            <ProductCard key={product.slug} product={product} priority={i < 3} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            {filtersUi.prevPage}
          </Button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
            <Button
              key={num}
              type="button"
              variant={num === safePage ? "default" : "outline"}
              size="sm"
              onClick={() => setPage(num)}
              className="w-9"
            >
              {num}
            </Button>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            {filtersUi.nextPage}
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
