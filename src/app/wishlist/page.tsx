import type { Metadata } from "next";

import { Section } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { WishlistClient } from "@/components/store/wishlist-client";
import { getPage, getProducts, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("wishlist")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/wishlist",
  });
}

export default async function WishlistPage() {
  const [site, page, products] = await Promise.all([getSite(), getPage("wishlist"), getProducts()]);

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/wishlist" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />
      <Section>
        <WishlistClient products={products} copy={page} />
      </Section>
    </>
  );
}
