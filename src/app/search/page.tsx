import type { Metadata } from "next";

import { Section } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { SearchClient } from "@/components/store/search-client";
import { getPage, getProducts, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("search")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/search",
  });
}

export default async function SearchPage() {
  const [site, page, products] = await Promise.all([getSite(), getPage("search"), getProducts()]);

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/search" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />
      <Section>
        <SearchClient products={products} copy={page} />
      </Section>
    </>
  );
}
