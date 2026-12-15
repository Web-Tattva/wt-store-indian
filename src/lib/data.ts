/**
 * Data access layer. THE ONLY place that knows where content comes from.
 *
 * Every function reads local JSON (content/*.json, data/*.json) and validates it
 * with the zod schemas in ./schema.ts. Later a backend can replace the bodies of these
 * functions without touching any page or component.
 *
 * Server-only. Never import this file from a client component.
 */
import { z } from "zod";

import {
  collectionsSchema,
  couponsSchema,
  faqsSchema,
  legalSchema,
  productsSchema,
  siteSchema,
  sizeChartSchema,
  statsSchema,
  teamSchema,
  testimonialsSchema,
  trustBadgesSchema,
  type Collection,
  type Coupon,
  type Faq,
  type LegalKey,
  type LegalPage,
  type Product,
  type Site,
  type SizeChart,
  type Stat,
  type TeamMember,
  type Testimonial,
  type TrustBadge,
  type UiStrings,
} from "./schema";
import { fillTemplate } from "./template";

function parse<T extends z.ZodType>(file: string, schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid content in ${file}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

function once<T>(load: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | undefined;
  return () => {
    cached ??= load().catch((error: unknown) => {
      cached = undefined;
      throw error;
    });
    return cached;
  };
}

const loadSite = once(async () =>
  parse("content/site.json", siteSchema, (await import("@content/site.json")).default),
);
const loadLegal = once(async () =>
  parse("content/legal.json", legalSchema, (await import("@content/legal.json")).default),
);
const loadCollections = once(async () =>
  parse("data/collections.json", collectionsSchema, (await import("@data/collections.json")).default),
);
const loadProducts = once(async () =>
  parse("data/products.json", productsSchema, (await import("@data/products.json")).default),
);
const loadCoupons = once(async () =>
  parse("data/coupons.json", couponsSchema, (await import("@data/coupons.json")).default),
);
const loadTrustBadges = once(async () =>
  parse("data/trust-badges.json", trustBadgesSchema, (await import("@data/trust-badges.json")).default),
);
const loadSizeChart = once(async () =>
  parse("data/size-chart.json", sizeChartSchema, (await import("@data/size-chart.json")).default),
);
const loadTeam = once(async () =>
  parse("data/team.json", teamSchema, (await import("@data/team.json")).default),
);
const loadTestimonials = once(async () =>
  parse("data/testimonials.json", testimonialsSchema, (await import("@data/testimonials.json")).default),
);
const loadFaqs = once(async () =>
  parse("data/faqs.json", faqsSchema, (await import("@data/faqs.json")).default),
);
const loadStats = once(async () =>
  parse("data/stats.json", statsSchema, (await import("@data/stats.json")).default),
);

/* -------------------------------------------------------------------------- */
/* Site                                                                       */
/* -------------------------------------------------------------------------- */

export async function getSite(): Promise<Site> {
  return loadSite();
}

export async function getUi(): Promise<UiStrings> {
  return (await loadSite()).ui;
}

export async function getPage<K extends keyof Site["pages"]>(key: K): Promise<Site["pages"][K]> {
  return (await loadSite()).pages[key];
}

export async function getTemplateVars(): Promise<Record<string, string>> {
  const site = await loadSite();
  const a = site.contact.address;
  const address = [a.street, a.locality, `${a.city} ${a.postalCode}`, a.region, a.country]
    .filter(Boolean)
    .join(", ");
  return {
    url: site.url,
    year: String(new Date().getFullYear()),
    name: site.business.name,
    "business.name": site.business.name,
    "business.legalName": site.business.legalName,
    "contact.email": site.contact.email,
    "contact.phone": site.contact.phone,
    address,
    "compliance.jurisdiction": site.compliance.jurisdiction,
    "grievance.name": site.compliance.grievanceOfficer?.name ?? site.business.legalName,
    "grievance.email": site.compliance.grievanceOfficer?.email ?? site.contact.email,
  };
}

/* -------------------------------------------------------------------------- */
/* Storefront data                                                            */
/* -------------------------------------------------------------------------- */

export async function getCollections(): Promise<Collection[]> {
  return loadCollections();
}

export async function getFeaturedCollections(): Promise<Collection[]> {
  return (await loadCollections()).filter((c) => c.featured);
}

export async function getCollection(slug: string): Promise<Collection | undefined> {
  return (await loadCollections()).find((c) => c.slug === slug);
}

export async function getProducts(): Promise<Product[]> {
  return loadProducts();
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return (await loadProducts()).filter((p) => p.featured);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await loadProducts()).find((p) => p.slug === slug);
}

export async function getProductsByCollection(collectionSlug: string): Promise<Product[]> {
  return (await loadProducts()).filter(
    (p) => p.collection === collectionSlug || p.collections.includes(collectionSlug),
  );
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const all = await loadProducts();
  const sameCollection = all.filter(
    (p) =>
      p.slug !== product.slug &&
      (p.collection === product.collection || p.collections.some((c) => product.collections.includes(c))),
  );
  if (sameCollection.length >= limit) return sameCollection.slice(0, limit);
  const rest = all.filter((p) => p.slug !== product.slug && !sameCollection.some((s) => s.slug === p.slug));
  return [...sameCollection, ...rest].slice(0, limit);
}

export async function getCoupons(): Promise<Coupon[]> {
  return loadCoupons();
}

export async function getTrustBadges(): Promise<TrustBadge[]> {
  return loadTrustBadges();
}

export async function getSizeChart(): Promise<SizeChart> {
  return loadSizeChart();
}

export async function getTeam(): Promise<TeamMember[]> {
  return loadTeam();
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return loadTestimonials();
}

export async function getFaqs(): Promise<Faq[]> {
  return loadFaqs();
}

export async function getStats(): Promise<Stat[]> {
  return loadStats();
}

/* -------------------------------------------------------------------------- */
/* Legal pages                                                                */
/* -------------------------------------------------------------------------- */

function fillLegalPage(page: LegalPage, vars: Record<string, string>): LegalPage {
  const fill = (s: string) => fillTemplate(s, vars, `content/legal.json (${page.key})`);
  return {
    ...page,
    title: fill(page.title),
    description: fill(page.description),
    intro: page.intro.map(fill),
    sections: page.sections.map((section) => ({
      heading: fill(section.heading),
      paragraphs: section.paragraphs.map(fill),
      list: section.list.map(fill),
    })),
  };
}

export async function getLegalPages(): Promise<LegalPage[]> {
  const [site, legal, vars] = await Promise.all([loadSite(), loadLegal(), getTemplateVars()]);
  const enabled = site.compliance.legalPages;
  return legal.pages
    .filter((page) => enabled[page.key as LegalKey])
    .map((page) => fillLegalPage(page, vars));
}

export async function getLegalPage(slug: string): Promise<LegalPage | undefined> {
  return (await getLegalPages()).find((p) => p.slug === slug);
}
