/**
 * Section registry: lets content/site.json reorder sections per page.
 *
 * Every page lists its sections, in order, in site.json `pages.<page>.sections`
 * (validated against SHARED_SECTION_KEYS in src/lib/schema.ts).
 * SectionList alternates background tone (default / surface) by position.
 */
import { Fragment, type ReactNode } from "react";

import { Section, SectionHeading } from "@/components/primitives";
import {
  getCollections,
  getFeaturedCollections,
  getFeaturedProducts,
  getFaqs,
  getProducts,
  getSite,
  getStats,
  getTeam,
  getTestimonials,
  getTrustBadges,
} from "@/lib/data";
import type { SharedSectionKey } from "@/lib/schema";

import { CollectionsSection } from "./collections-section";
import { CraftStorySection } from "./craft-story-section";
import { CtaBand } from "./cta-band";
import { FaqList } from "./faq-list";
import { FeaturedProductsSection } from "./featured-products-section";
import { RangoliDivider } from "./rangoli-divider";
import { StatsBand } from "./stats-band";
import { TeamGrid } from "./team-grid";
import { Testimonials } from "./testimonials";
import { TrustBadges } from "./trust-badges";
import type { SectionTone } from "./types";

export type SectionContext = { tone: SectionTone; id: string };
export type SectionRender = (ctx: SectionContext) => ReactNode;

export function SectionList<K extends string>({
  order,
  sections,
}: {
  order: readonly K[];
  sections: Record<K, SectionRender>;
}) {
  return (
    <>
      {order.map((key, i) => (
        <Fragment key={key}>
          {sections[key]({ tone: i % 2 === 1 ? "surface" : "default", id: `section-${key}` })}
        </Fragment>
      ))}
    </>
  );
}

type SharedOptions = {
  allCollections?: boolean;
};

export async function sharedSections(
  options: SharedOptions = {},
): Promise<Record<SharedSectionKey, SectionRender>> {
  const [site, collections, featuredCols, products, featuredProds, badges, stats, team, reviews, faqs] =
    await Promise.all([
      getSite(),
      getCollections(),
      getFeaturedCollections(),
      getProducts(),
      getFeaturedProducts(),
      getTrustBadges(),
      getStats(),
      getTeam(),
      getTestimonials(),
      getFaqs(),
    ]);

  const { ui, blocks } = site;
  const shownCollections = options.allCollections
    ? collections
    : featuredCols.length > 0
      ? featuredCols
      : collections;
  const shownProducts = featuredProds.length > 0 ? featuredProds : products.slice(0, 6);

  return {
    trustBadges: (ctx) => <TrustBadges {...ctx} copy={blocks.trustBadges} badges={badges} />,
    collections: (ctx) => (
      <CollectionsSection
        {...ctx}
        copy={blocks.collections}
        collections={shownCollections}
        learnMoreLabel={ui.learnMore}
        viewAll={
          shownCollections.length < collections.length
            ? { label: ui.viewAll, href: "/collections" }
            : undefined
        }
      />
    ),
    rangoliDivider: (ctx) => <RangoliDivider {...ctx} />,
    featuredProducts: (ctx) => (
      <FeaturedProductsSection
        {...ctx}
        copy={blocks.featuredProducts}
        products={shownProducts}
        viewAll={products.length > shownProducts.length ? { label: ui.viewAll, href: "/shop" } : undefined}
      />
    ),
    craftStory: (ctx) => (
      <CraftStorySection {...ctx} copy={blocks.craftStory} externalLabel={ui.externalLinkSuffix} />
    ),
    stats: (ctx) =>
      stats.length > 0 ? (
        <Section id={ctx.id} tone="primary" size="sm" aria-labelledby={`${ctx.id}-heading`}>
          <StatsBand stats={stats} title={blocks.stats.title} />
        </Section>
      ) : null,
    reviews: (ctx) =>
      reviews.length > 0 ? (
        <Section id={ctx.id} tone={ctx.tone} aria-labelledby={`${ctx.id}-heading`}>
          <SectionHeading
            id={`${ctx.id}-heading`}
            eyebrow={blocks.reviews.eyebrow}
            title={blocks.reviews.title}
            subtitle={blocks.reviews.subtitle}
            align="center"
            className="mb-10"
          />
          <Testimonials testimonials={reviews} sampleLabel={ui.sampleBadge} />
        </Section>
      ) : null,
    team: (ctx) =>
      team.length > 0 ? (
        <Section id={ctx.id} tone={ctx.tone} aria-labelledby={`${ctx.id}-heading`}>
          <SectionHeading
            id={`${ctx.id}-heading`}
            eyebrow={blocks.team.eyebrow}
            title={blocks.team.title}
            subtitle={blocks.team.subtitle}
            align="center"
            className="mb-10"
          />
          <TeamGrid team={team} sampleLabel={ui.sampleBadge} />
        </Section>
      ) : null,
    faq: (ctx) =>
      faqs.length > 0 ? (
        <Section id={ctx.id} tone={ctx.tone} aria-labelledby={`${ctx.id}-heading`}>
          <SectionHeading
            id={`${ctx.id}-heading`}
            eyebrow={blocks.faq.eyebrow}
            title={blocks.faq.title}
            subtitle={blocks.faq.subtitle}
            align="center"
            className="mb-10"
          />
          <FaqList faqs={faqs} headingLevel={3} />
        </Section>
      ) : null,
    cta: (ctx) => (
      <Section id={ctx.id} tone={ctx.tone} size="sm">
        <CtaBand
          title={blocks.cta.title}
          subtitle={blocks.cta.subtitle}
          primary={blocks.cta.primary}
          secondary={blocks.cta.secondary}
          externalLabel={ui.externalLinkSuffix}
        />
      </Section>
    ),
  };
}
