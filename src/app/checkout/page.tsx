import type { Metadata } from "next";

import { Section } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { CheckoutClient } from "@/components/store/checkout-client";
import { getPage, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("checkout")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/checkout",
  });
}

export default async function CheckoutPage() {
  const [site, page, successPage] = await Promise.all([
    getSite(),
    getPage("checkout"),
    getPage("orderSuccess"),
  ]);

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/checkout" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />
      <Section>
        <CheckoutClient orderPrefix={successPage.orderPrefix} />
      </Section>
    </>
  );
}
