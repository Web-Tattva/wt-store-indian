import type { Metadata } from "next";

import { ContactForm } from "@/components/features/contact-form";
import { MapEmbed } from "@/components/features/map-embed";
import { Section, SectionHeading } from "@/components/primitives";
import { ContactDetails } from "@/components/sections/contact-details";
import { PageHeader } from "@/components/sections/page-header";
import { getLegalPages, getPage, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";
import { directionsHref, mapEmbedSrc } from "@/lib/site-utils";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("contact")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [site, page, shopPage, legalPages] = await Promise.all([
    getSite(),
    getPage("contact"),
    getPage("shop"),
    getLegalPages(),
  ]);

  const privacy = legalPages.find((p) => p.key === "privacy");

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/contact" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={page.form.eyebrow}
              title={page.form.title}
              subtitle={page.form.subtitle}
              className="mb-6"
            />
            <ContactForm
              copy={site.ui.form}
              services={shopPage.enquiryOptions.map((o) => ({ value: o, label: o }))}
              privacy={{ label: privacy?.title ?? "", href: privacy ? `/legal/${privacy.slug}` : null }}
              endpoint={site.forms.endpoint}
            />
          </div>

          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={page.info.eyebrow}
              title={page.info.title}
              className="mb-6"
            />
            <ContactDetails site={site} />
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading
          eyebrow={page.map.eyebrow}
          title={page.map.title}
          subtitle={page.map.subtitle}
          className="mb-6"
        />
        <MapEmbed
          src={mapEmbedSrc(site)}
          title={site.ui.map.iframeTitle}
          loadLabel={site.ui.map.load}
          note={site.ui.map.note}
          directionsHref={directionsHref(site)}
          directionsLabel={site.ui.getDirections}
          externalLabel={site.ui.externalLinkSuffix}
        />
      </Section>
    </>
  );
}
