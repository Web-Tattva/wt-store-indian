import type { Metadata } from "next";

import { Section } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { ShopCatalog } from "@/components/store/shop-catalog";
import { getCollections, getPage, getProducts, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("shop")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/shop",
  });
}

export default async function ShopPage() {
  const [site, page, products, collections] = await Promise.all([
    getSite(),
    getPage("shop"),
    getProducts(),
    getCollections(),
  ]);

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/shop" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />

      <Section>
        <ShopCatalog
          products={products}
          collections={collections}
          filtersUi={site.ui.store.filters}
        />
      </Section>
    </>
  );
}
