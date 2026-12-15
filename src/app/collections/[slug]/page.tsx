import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Section } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { TrustBadges } from "@/components/sections/trust-badges";
import { ShopCatalog } from "@/components/store/shop-catalog";
import {
  getCollection,
  getCollections,
  getProductsByCollection,
  getSite,
  getTrustBadges,
} from "@/lib/data";
import { collectionPath, EMPTY_STATIC_PARAM, slugParams } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  const collections = await getCollections();
  return slugParams(collections.map((c) => c.slug));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [site, collection] = await Promise.all([getSite(), getCollection(slug)]);
  if (!collection) return {};
  return pageMetadata(site, {
    title: collection.seo?.title ?? collection.title,
    description: collection.seo?.description ?? collection.description,
    path: collectionPath(collection.slug),
  });
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === EMPTY_STATIC_PARAM) notFound();

  const [site, collection, collections, products, badges] = await Promise.all([
    getSite(),
    getCollection(slug),
    getCollections(),
    getProductsByCollection(slug),
    getTrustBadges(),
  ]);
  if (!collection) notFound();

  return (
    <>
      <PageHeader
        title={collection.title}
        subtitle={collection.description}
        breadcrumbs={[
          { name: site.ui.home, path: "/" },
          { name: site.pages.collections.header.title, path: "/collections" },
          { name: collection.title, path: collectionPath(collection.slug) },
        ]}
        breadcrumbLabel={site.ui.breadcrumb}
      />

      <Section>
        <ShopCatalog
          products={products}
          collections={collections}
          filtersUi={site.ui.store.filters}
          initialCollection={collection.slug}
        />
      </Section>

      <TrustBadges id="collection-trust" tone="surface" copy={site.blocks.trustBadges} badges={badges} />
    </>
  );
}
