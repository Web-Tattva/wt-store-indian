/**
 * pnpm validate
 *
 * Validates content/*.json and data/*.json against the zod schemas in src/lib/schema.ts,
 * then runs cross-file checks. Exits with code 1 on any error. Runs before every build.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { STATIC_ROUTES } from "../src/lib/routes";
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
  type ImageData,
} from "../src/lib/schema";
import { fillTemplate } from "../src/lib/template";

const root = process.cwd();
const errors: string[] = [];
const warnings: string[] = [];

function load<T extends z.ZodType>(file: string, schema: T): z.output<T> | undefined {
  const path = join(root, file);
  if (!existsSync(path)) {
    errors.push(`${file}: file is missing`);
    return undefined;
  }
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    errors.push(`${file}: invalid JSON: ${(error as Error).message}`);
    return undefined;
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    errors.push(`${file}:\n${z.prettifyError(result.error)}`);
    return undefined;
  }
  return result.data;
}

const site = load("content/site.json", siteSchema);
const legal = load("content/legal.json", legalSchema);
const collections = load("data/collections.json", collectionsSchema);
const products = load("data/products.json", productsSchema);
const coupons = load("data/coupons.json", couponsSchema);
const trustBadges = load("data/trust-badges.json", trustBadgesSchema);
const sizeChart = load("data/size-chart.json", sizeChartSchema);
const team = load("data/team.json", teamSchema);
const testimonials = load("data/testimonials.json", testimonialsSchema);
const faqs = load("data/faqs.json", faqsSchema);
const stats = load("data/stats.json", statsSchema);

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

function checkImage(file: string, image: ImageData | undefined) {
  if (!image || !image.src.startsWith("/")) return;
  if (!existsSync(join(root, "public", image.src))) {
    errors.push(`${file}: image not found in /public: ${image.src}`);
  }
}

if (
  site &&
  legal &&
  collections &&
  products &&
  coupons &&
  trustBadges &&
  sizeChart &&
  team &&
  testimonials &&
  faqs &&
  stats
) {
  const live = !site.demoBadge.enabled;

  // Slugs and uniqueness
  for (const s of duplicates(collections.map((c) => c.slug))) {
    errors.push(`data/collections.json: duplicate slug "${s}"`);
  }
  for (const s of duplicates(products.map((p) => p.slug))) {
    errors.push(`data/products.json: duplicate slug "${s}"`);
  }
  for (const sku of duplicates(products.map((p) => p.sku))) {
    errors.push(`data/products.json: duplicate SKU "${sku}"`);
  }
  for (const code of duplicates(coupons.map((c) => c.code.toUpperCase()))) {
    errors.push(`data/coupons.json: duplicate coupon code "${code}"`);
  }
  for (const s of duplicates(legal.pages.map((p) => p.slug))) {
    errors.push(`content/legal.json: duplicate slug "${s}"`);
  }
  for (const q of duplicates(faqs.map((f) => f.question))) {
    errors.push(`data/faqs.json: duplicate question "${q}"`);
  }

  // Product -> Collection cross-check
  const collectionSlugs = new Set(collections.map((c) => c.slug));
  for (const p of products) {
    if (!collectionSlugs.has(p.collection)) {
      errors.push(`data/products.json (${p.slug}): primary collection "${p.collection}" not found in data/collections.json`);
    }
    for (const cSlug of p.collections) {
      if (!collectionSlugs.has(cSlug)) {
        errors.push(`data/products.json (${p.slug}): collection "${cSlug}" not found in data/collections.json`);
      }
    }
  }

  // Internal links must point at real pages
  const enabledLegal = legal.pages.filter((p) => site.compliance.legalPages[p.key]);
  const knownRoutes = new Set<string>([
    ...STATIC_ROUTES,
    ...collections.map((c) => `/collections/${c.slug}`),
    ...products.map((p) => `/products/${p.slug}`),
    ...enabledLegal.map((p) => `/legal/${p.slug}`),
  ]);
  const normalize = (href: string) => {
    const path = href.split(/[?#]/)[0] ?? "/";
    return path === "/" ? "/" : path.replace(/\/+$/, "");
  };
  const links = [
    ...site.nav.main.map((l) => ["nav.main", l.href] as const),
    ["nav.cta", site.nav.cta.href] as const,
    ...site.footer.columns.flatMap((c) => c.links.map((l) => [`footer.columns "${c.title}"`, l.href] as const)),
    ["pages.home.hero.primaryCta", site.pages.home.hero.primaryCta.href] as const,
    ...(site.pages.home.hero.secondaryCta
      ? [["pages.home.hero.secondaryCta", site.pages.home.hero.secondaryCta.href] as const]
      : []),
    ["blocks.craftStory.cta", site.blocks.craftStory.cta.href] as const,
    ["blocks.cta.primary", site.blocks.cta.primary.href] as const,
    ...(site.blocks.cta.secondary ? [["blocks.cta.secondary", site.blocks.cta.secondary.href] as const] : []),
    ["pages.orderSuccess.primaryCta", site.pages.orderSuccess.primaryCta.href] as const,
    ["pages.orderSuccess.secondaryCta", site.pages.orderSuccess.secondaryCta.href] as const,
    ["pages.wishlist.emptyCta", site.pages.wishlist.emptyCta.href] as const,
  ];
  for (const [where, href] of links) {
    if (href.startsWith("/") && !knownRoutes.has(normalize(href))) {
      errors.push(
        `content/site.json ${where}: "${href}" is not a page. Known pages: ${[...knownRoutes].join(", ")}`,
      );
    }
  }

  // Legal placeholders
  const a = site.contact.address;
  const vars: Record<string, string> = {
    url: site.url,
    year: "2000",
    name: site.business.name,
    "business.name": site.business.name,
    "business.legalName": site.business.legalName,
    "contact.email": site.contact.email,
    "contact.phone": site.contact.phone,
    address: [a.street, a.locality, a.city].join(", "),
    "compliance.jurisdiction": site.compliance.jurisdiction,
    "grievance.name": "x",
    "grievance.email": "x",
  };
  for (const page of legal.pages) {
    const texts = [
      page.title,
      page.description,
      ...page.intro,
      ...page.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...s.list]),
    ];
    for (const t of texts) {
      try {
        fillTemplate(t, vars, `content/legal.json (${page.key})`);
      } catch (error) {
        errors.push((error as Error).message);
      }
    }
  }

  // Images exist in /public
  checkImage("content/site.json business.logo", site.business.logo);
  checkImage("content/site.json pages.home.hero.image", site.pages.home.hero.image);
  checkImage("content/site.json blocks.craftStory.image", site.blocks.craftStory.image);
  checkImage("content/site.json pages.about.story.image", site.pages.about.story.image);
  collections.forEach((c) => checkImage(`data/collections.json (${c.slug})`, c.image));
  products.forEach((p) => p.images.forEach((img, idx) => checkImage(`data/products.json (${p.slug} #${idx + 1})`, img)));
  team.forEach((m) => checkImage(`data/team.json (${m.name})`, m.image));

  // Sample & placeholder checks
  const sampleCount =
    team.filter((m) => m.sample).length +
    testimonials.filter((t) => t.sample).length +
    stats.filter((s) => s.sample).length;
  const placeholders: string[] = [];
  if (/example\.com/i.test(site.url)) placeholders.push("site.url uses example.com");
  if (/example\.com/i.test(site.contact.email)) placeholders.push("contact.email uses example.com");
  if (/98765\s?43210/.test(site.contact.phone)) placeholders.push("contact.phone is the sample number");
  if (site.seo.noindex) placeholders.push("seo.noindex is true");

  if (live) {
    if (sampleCount > 0) errors.push(`${sampleCount} item(s) still have "sample": true.`);
    placeholders.forEach((p) => errors.push(`${p} (demoBadge.enabled is false)`));
  } else if (sampleCount > 0 || placeholders.length > 0) {
    warnings.push(
      `Demo mode: ${sampleCount} sample item(s) and ${placeholders.length} placeholder value(s) present. They become errors when demoBadge.enabled is false.`,
    );
  }
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length > 0) {
  console.error(`\n✖ Content validation failed (${errors.length} error(s)):\n`);
  for (const e of errors) console.error(`- ${e}\n`);
  process.exit(1);
}
console.log(`✔ Content is valid${warnings.length ? ` (${warnings.length} warning(s))` : ""}.`);
