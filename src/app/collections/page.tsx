import type { Metadata } from "next";

import { CollectionsSection } from "@/components/sections/collections-section";
import { PageHeader } from "@/components/sections/page-header";
import { RangoliDivider } from "@/components/sections/rangoli-divider";
import { getCollections, getPage, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("collections")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/collections",
  });
}

export default async function CollectionsPage() {
  const [site, page, collections] = await Promise.all([
    getSite(),
    getPage("collections"),
    getCollections(),
  ]);

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/collections" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />
      <CollectionsSection
        id="all-collections"
        copy={site.blocks.collections}
        collections={collections}
        learnMoreLabel={site.ui.learnMore}
      />
      <RangoliDivider id="collections-divider" tone="surface" />
    </>
  );
}
