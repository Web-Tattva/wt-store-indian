import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Icon, Section } from "@/components/primitives";
import { FeaturedProductsSection } from "@/components/sections/featured-products-section";
import { TrustBadges } from "@/components/sections/trust-badges";
import { ProductDetailClient } from "@/components/store/product-detail-client";
import { ProductGallery } from "@/components/store/product-gallery";
import { Badge } from "@/components/ui/badge";
import {
  getCollection,
  getProduct,
  getProducts,
  getRelatedProducts,
  getSite,
  getSizeChart,
  getTrustBadges,
} from "@/lib/data";
import { collectionPath, EMPTY_STATIC_PARAM, productPath, slugParams } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await getProducts();
  return slugParams(products.map((p) => p.slug));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [site, product] = await Promise.all([getSite(), getProduct(slug)]);
  if (!product) return {};
  return pageMetadata(site, {
    title: product.seo?.title ?? product.title,
    description: product.seo?.description ?? product.subtitle,
    path: productPath(product.slug),
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === EMPTY_STATIC_PARAM) notFound();

  const [site, product, sizeChart, badges] = await Promise.all([
    getSite(),
    getProduct(slug),
    getSizeChart(),
    getTrustBadges(),
  ]);
  if (!product) notFound();

  const [collection, related] = await Promise.all([
    getCollection(product.collection),
    getRelatedProducts(product, 3),
  ]);

  const { store } = site.ui;

  return (
    <>
      <Section size="sm">
        {/* Breadcrumb */}
        <nav aria-label={site.ui.breadcrumb} className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            {site.ui.home}
          </Link>
          <Icon name="chevron-right" className="size-3.5" />
          <Link href="/shop" className="hover:text-foreground">
            {site.pages.shop.header.title}
          </Link>
          {collection ? (
            <>
              <Icon name="chevron-right" className="size-3.5" />
              <Link href={collectionPath(collection.slug)} className="hover:text-foreground">
                {collection.title}
              </Link>
            </>
          ) : null}
          <Icon name="chevron-right" className="size-3.5" />
          <span className="font-medium text-foreground">{product.title}</span>
        </nav>

        {/* Product 2-col layout */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProductGallery images={product.images} zoomHint={store.zoomHint} />
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {product.badge ? <Badge>{product.badge}</Badge> : null}
                <span className="text-xs font-medium text-muted-foreground">
                  {store.skuLabel}: {product.sku}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium">
                  <Icon name="star" className="size-3.5 fill-highlight text-highlight" />
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>

              <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">
                {product.title}
              </h1>
              <p className="text-base text-muted-foreground">{product.subtitle}</p>
            </div>

            <ProductDetailClient product={product} sizeChart={sizeChart} />

            {/* Specifications */}
            <dl className="grid gap-3 rounded-xl border bg-surface/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">{store.fabricLabel}</dt>
                <dd className="font-medium">{product.fabric}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{store.weaveLabel}</dt>
                <dd className="font-medium">{product.weave}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{store.occasionLabel}</dt>
                <dd className="font-medium">{product.occasion}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{store.lengthLabel}</dt>
                <dd className="font-medium">{product.lengthMeters}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">{store.careLabel}</dt>
                <dd className="font-medium">{product.care}</dd>
              </div>
            </dl>

            {/* Description & Highlights */}
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              {product.description.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>

            <div>
              <h2 className="mb-2 font-heading text-base font-semibold">{store.highlightsTitle}</h2>
              <ul className="space-y-1.5 text-sm">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <Icon name="circle-check" className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <TrustBadges id="product-trust" tone="surface" copy={site.blocks.trustBadges} badges={badges} />

      {related.length > 0 ? (
        <FeaturedProductsSection
          id="related-products"
          copy={{ title: store.relatedTitle }}
          products={related}
        />
      ) : null}
    </>
  );
}
