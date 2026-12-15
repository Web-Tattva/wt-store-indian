import type { Metadata } from "next";

import { Section } from "@/components/primitives";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqList } from "@/components/sections/faq-list";
import { PageHeader } from "@/components/sections/page-header";
import { getFaqs, getPage, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("faq")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/faq",
  });
}

export default async function FaqPage() {
  const [site, page, faqs] = await Promise.all([getSite(), getPage("faq"), getFaqs()]);

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/faq" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />

      <Section>
        <FaqList faqs={faqs} headingLevel={2} />
      </Section>

      <Section tone="surface" size="sm">
        <CtaBand
          title={site.blocks.cta.title}
          subtitle={site.blocks.cta.subtitle}
          primary={site.blocks.cta.primary}
          secondary={site.blocks.cta.secondary}
          externalLabel={site.ui.externalLinkSuffix}
        />
      </Section>
    </>
  );
}
