/**
 * zod schemas for every content file (content/*.json, data/*.json) and for form input.
 *
 * - Objects are strict: an unknown or misspelled key is an error, not silently ignored.
 * - `pnpm validate` (scripts/validate-content.ts) runs these plus cross-file checks.
 * - src/lib/data.ts parses with these too, so `pnpm build` fails on invalid content.
 */
import { z } from "zod";

import { ICON_NAMES } from "@/components/primitives/icon-names";
import { BUSINESS_CATEGORIES } from "@/lib/seo/categories";
import { COLOR_PRESET_NAMES } from "@/theme/presets";

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

export const text = z.string().trim().min(1, "Must not be empty");

export const href = text.refine(
  (v) => /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/.test(v),
  "Must start with '/', '#', 'https://', 'http://', 'mailto:' or 'tel:'",
);

export const imageSrc = text.refine(
  (v) => /^(\/(?!\/)|https:\/\/)/.test(v),
  "Must be a /public path (starting with '/') or an https:// URL",
);

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const time24 = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24h HH:MM, e.g. 09:30");

export const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
export const daySchema = z.enum(DAYS);
export const iconName = z.enum(ICON_NAMES);

export const SOCIAL_PLATFORMS = [
  "facebook",
  "instagram",
  "youtube",
  "whatsapp",
  "x",
  "linkedin",
  "pinterest",
  "google",
  "threads",
  "telegram",
] as const;

export const linkSchema = z.strictObject({
  label: text,
  href,
});

export const imageSchema = z.strictObject({
  src: imageSrc,
  alt: z.string().trim(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blurDataURL: z.string().startsWith("data:image/").optional(),
});

export const sectionCopySchema = z.strictObject({
  eyebrow: text.optional(),
  title: text,
  subtitle: text.optional(),
});

export const pageSeoSchema = z.strictObject({
  title: text,
  description: text.max(300),
});

const pageHeaderSchema = z.strictObject({
  title: text,
  subtitle: text.optional(),
});

/* -------------------------------------------------------------------------- */
/* Section keys (reorderable per page from content/site.json)                 */
/* -------------------------------------------------------------------------- */

export const SHARED_SECTION_KEYS = [
  "trustBadges",
  "collections",
  "rangoliDivider",
  "featuredProducts",
  "craftStory",
  "stats",
  "reviews",
  "team",
  "faq",
  "cta",
] as const;

export type SharedSectionKey = (typeof SHARED_SECTION_KEYS)[number];
const sharedSectionKey = z.enum(SHARED_SECTION_KEYS);

/* -------------------------------------------------------------------------- */
/* content/site.json                                                          */
/* -------------------------------------------------------------------------- */

const addressSchema = z.strictObject({
  street: text,
  locality: z.string().trim(),
  city: text,
  region: text,
  postalCode: text,
  country: text,
  countryCode: z.string().regex(/^[A-Z]{2}$/, "ISO 3166-1 alpha-2, e.g. IN"),
});

const hoursSchema = z.strictObject({
  days: z.array(daySchema).min(1),
  opens: time24,
  closes: time24,
});

const storeUiSchema = z.strictObject({
  locale: text,
  currency: text,
  freeShippingThreshold: z.number().nonnegative(),
  standardShippingFee: z.number().nonnegative(),
  expressShippingFee: z.number().nonnegative(),
  addToCart: text,
  addedToCart: text,
  buyNow: text,
  quickView: text,
  viewDetails: text,
  outOfStock: text,
  inStock: text,
  savePercentLabel: text,
  askWhatsapp: text,
  whatsappProductTemplate: text,
  sizeChartButton: text,
  wishlistAdd: text,
  wishlistRemove: text,
  wishlistLabel: text,
  searchLabel: text,
  cartLabel: text,
  selectVariant: text,
  blouseIncludedLabel: text,
  lengthLabel: text,
  fabricLabel: text,
  weaveLabel: text,
  occasionLabel: text,
  careLabel: text,
  skuLabel: text,
  highlightsTitle: text,
  relatedTitle: text,
  zoomHint: text,
  filters: z.strictObject({
    title: text,
    allCollections: text,
    allFabrics: text,
    allOccasions: text,
    priceRange: text,
    allPrices: text,
    under5k: text,
    mid5kTo15k: text,
    above15k: text,
    inStockOnly: text,
    clearAll: text,
    sortLabel: text,
    sortFeatured: text,
    sortPriceAsc: text,
    sortPriceDesc: text,
    sortRating: text,
    showingCount: text,
    emptyTitle: text,
    emptyMessage: text,
    prevPage: text,
    nextPage: text,
  }),
  cart: z.strictObject({
    title: text,
    emptyTitle: text,
    emptyMessage: text,
    shopCta: text,
    remove: text,
    quantity: text,
    subtotal: text,
    discount: text,
    shipping: text,
    freeLabel: text,
    total: text,
    freeShippingNote: text,
    couponLabel: text,
    couponPlaceholder: text,
    applyCoupon: text,
    removeCoupon: text,
    couponHint: text,
    couponApplied: text,
    couponInvalid: text,
    couponMinOrder: text,
    proceedCheckout: text,
    continueShopping: text,
  }),
  checkout: z.strictObject({
    addressTitle: text,
    fullName: text,
    phone: text,
    email: text,
    street: text,
    city: text,
    state: text,
    pincode: text,
    deliveryTitle: text,
    standardLabel: text,
    standardEta: text,
    expressLabel: text,
    expressEta: text,
    pickupLabel: text,
    pickupEta: text,
    paymentTitle: text,
    upiLabel: text,
    upiNote: text,
    cardLabel: text,
    cardNote: text,
    codLabel: text,
    codNote: text,
    summaryTitle: text,
    placeOrder: text,
    processing: text,
    demoNotice: text,
  }),
});

const uiSchema = z.strictObject({
  skipToContent: text,
  home: text,
  openMenu: text,
  closeMenu: text,
  close: text,
  breadcrumb: text,
  menuTitle: text,
  toggleTheme: text,
  callNow: text,
  whatsapp: text,
  whatsappAria: text,
  email: text,
  getDirections: text,
  learnMore: text,
  viewAll: text,
  sampleBadge: text,
  externalLinkSuffix: text,
  contactInfo: z.strictObject({
    phone: text,
    email: text,
    address: text,
    hours: text,
    closed: text,
  }),
  days: z.strictObject({
    Mo: text,
    Tu: text,
    We: text,
    Th: text,
    Fr: text,
    Sa: text,
    Su: text,
  }),
  map: z.strictObject({
    load: text,
    note: text,
    iframeTitle: text,
  }),
  video: z.strictObject({
    play: text,
  }),
  cookie: z.strictObject({
    message: text,
    accept: text,
    decline: text,
    policyLink: text,
  }),
  form: z.strictObject({
    labels: z.strictObject({
      name: text,
      phone: text,
      email: text,
      service: text,
      message: text,
      consent: text,
    }),
    placeholders: z.strictObject({
      name: z.string(),
      phone: z.string(),
      email: z.string(),
      message: z.string(),
    }),
    optional: text,
    selectService: text,
    submit: text,
    submitting: text,
    successTitle: text,
    successMessage: text,
    errorMessage: text,
    errors: z.strictObject({
      required: text,
      invalidEmail: text,
      invalidPhone: text,
      tooShort: text,
      tooLong: text,
      consent: text,
    }),
  }),
  footer: z.strictObject({
    contact: text,
    legal: text,
    followUs: text,
    gstin: text,
  }),
  legal: z.strictObject({
    lastUpdated: text,
  }),
  notFound: z.strictObject({
    code: text,
    title: text,
    message: text,
    cta: text,
  }),
  store: storeUiSchema,
});

const blocksSchema = z.strictObject({
  trustBadges: sectionCopySchema,
  collections: sectionCopySchema,
  featuredProducts: sectionCopySchema,
  craftStory: sectionCopySchema.extend({
    paragraphs: z.array(text).min(1),
    cta: linkSchema,
    image: imageSchema,
  }),
  stats: sectionCopySchema,
  reviews: sectionCopySchema,
  team: sectionCopySchema,
  faq: sectionCopySchema,
  cta: z.strictObject({
    eyebrow: text.optional(),
    title: text,
    subtitle: text.optional(),
    primary: linkSchema,
    secondary: linkSchema.optional(),
  }),
});

const pagesSchema = z.strictObject({
  home: z.strictObject({
    seo: pageSeoSchema,
    hero: z.strictObject({
      eyebrow: text.optional(),
      title: text,
      subtitle: text,
      primaryCta: linkSchema,
      secondaryCta: linkSchema.optional(),
      highlights: z.array(text).max(4),
      image: imageSchema,
      featuredTag: text,
    }),
    sections: z.array(sharedSectionKey),
  }),
  shop: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    enquiryOptions: z.array(text).min(1),
  }),
  collections: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
  }),
  product: z.strictObject({
    seo: pageSeoSchema,
  }),
  checkout: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
  }),
  orderSuccess: z.strictObject({
    seo: pageSeoSchema,
    eyebrow: text,
    title: text,
    message: text,
    orderPrefix: text,
    referenceLabel: text,
    paymentLabel: text,
    primaryCta: linkSchema,
    secondaryCta: linkSchema,
  }),
  wishlist: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    emptyTitle: text,
    emptyMessage: text,
    emptyCta: linkSchema,
  }),
  search: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    placeholder: text,
    emptyTitle: text,
    emptyMessage: text,
    suggestions: z.array(text).min(1),
  }),
  about: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    story: z.strictObject({
      title: text,
      paragraphs: z.array(text).min(1),
      image: imageSchema.optional(),
    }),
    values: sectionCopySchema.extend({
      items: z.array(z.strictObject({ icon: iconName, title: text, description: text })).max(6),
    }),
    sections: z.array(sharedSectionKey),
  }),
  faq: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
  }),
  contact: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    form: sectionCopySchema,
    info: sectionCopySchema,
    map: sectionCopySchema,
  }),
});

export const siteSchema = z.strictObject({
  url: z
    .url({ protocol: /^https?$/ })
    .refine((v) => !v.endsWith("/"), "No trailing slash, e.g. https://example.com"),
  locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, "e.g. en or en-IN"),
  business: z.strictObject({
    name: text,
    legalName: text,
    tagline: text,
    description: text.max(500),
    category: z.enum(BUSINESS_CATEGORIES),
    schemaType: text.optional(),
    foundedYear: z.number().int().min(1800).max(2100).optional(),
    priceRange: text.optional(),
    logo: imageSchema.optional(),
  }),
  contact: z.strictObject({
    phone: text.regex(/^\+?[\d\s\-()]{7,20}$/, "Digits, spaces, +, -, ( ) only"),
    whatsapp: z.string().regex(/^\d{8,15}$/, "Digits only incl. country code, no +"),
    whatsappMessage: text,
    email: z.email(),
    address: addressSchema,
    geo: z.strictObject({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }),
    hours: z.array(hoursSchema),
    hoursNote: text.optional(),
  }),
  social: z.array(
    z.strictObject({
      platform: z.enum(SOCIAL_PLATFORMS),
      url: z.url({ protocol: /^https$/ }),
      label: text,
    }),
  ),
  youtube: z.strictObject({
    channelUrl: z.url({ protocol: /^https$/ }).optional(),
    featuredVideoId: z
      .string()
      .regex(/^[\w-]{11}$/, "11-character YouTube video id")
      .optional(),
    featuredVideoTitle: text.optional(),
  }),
  nav: z.strictObject({
    main: z.array(linkSchema).min(1).max(8),
    cta: linkSchema,
  }),
  footer: z.strictObject({
    about: text,
    columns: z.array(z.strictObject({ title: text, links: z.array(linkSchema).min(1) })).max(3),
    copyright: text,
  }),
  seo: z.strictObject({
    titleTemplate: text.refine((v) => v.includes("%s"), "Must contain %s"),
    defaultTitle: text,
    description: text.max(300),
    keywords: z.array(text),
    twitterHandle: z
      .string()
      .regex(/^@\w{1,15}$/, "e.g. @business")
      .optional(),
    noindex: z.boolean(),
  }),
  compliance: z.strictObject({
    cookieNotice: z.boolean(),
    legalPages: z.strictObject({
      privacy: z.boolean(),
      terms: z.boolean(),
      refund: z.boolean(),
      shipping: z.boolean(),
    }),
    legalLastUpdated: z.iso.date(),
    jurisdiction: text,
    gstin: text.optional(),
    grievanceOfficer: z
      .strictObject({
        name: text,
        email: z.email(),
      })
      .optional(),
  }),
  features: z.strictObject({
    lite: z.boolean(),
    smoothScroll: z.boolean(),
    whatsappButton: z.boolean(),
    mobileCallBar: z.boolean(),
    themeToggle: z.boolean(),
  }),
  theme: z.strictObject({
    colorPreset: z.enum(COLOR_PRESET_NAMES),
    defaultMode: z.enum(["light", "dark", "system"]),
  }),
  demoBadge: z.strictObject({
    enabled: z.boolean(),
    label: text,
    href: z.url({ protocol: /^https$/ }),
  }),
  forms: z.strictObject({
    endpoint: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
  }),
  blocks: blocksSchema,
  pages: pagesSchema,
  ui: uiSchema,
});

export type Site = z.infer<typeof siteSchema>;
export type UiStrings = Site["ui"];
export type Link = z.infer<typeof linkSchema>;
export type ImageData = z.infer<typeof imageSchema>;
export type SectionCopy = z.infer<typeof sectionCopySchema>;
export type Day = z.infer<typeof daySchema>;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

/* -------------------------------------------------------------------------- */
/* data/*.json                                                                */
/* -------------------------------------------------------------------------- */

const sample = z.boolean();

export const collectionSchema = z.strictObject({
  slug,
  title: text,
  subtitle: text,
  occasionTag: text,
  description: text,
  image: imageSchema,
  featured: z.boolean(),
  seo: pageSeoSchema.optional(),
});

export const productVariantSchema = z.strictObject({
  id: text,
  name: text,
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use 6-digit hex, e.g. #8b1e24"),
  drapeOption: text,
});

export const productSchema = z.strictObject({
  slug,
  sku: text,
  title: text,
  subtitle: text,
  collection: slug,
  collections: z.array(slug).min(1),
  fabric: text,
  weave: text,
  occasion: text,
  price: z.number().positive(),
  compareAtPrice: z.number().positive().optional(),
  inStock: z.boolean(),
  featured: z.boolean(),
  badge: text.optional(),
  rating: z.number().min(1).max(5),
  reviewCount: z.number().int().nonnegative(),
  images: z.array(imageSchema).min(2),
  variants: z.array(productVariantSchema).min(1),
  blouseIncluded: z.boolean(),
  lengthMeters: text,
  care: text,
  description: z.array(text).min(1),
  highlights: z.array(text).min(1),
  seo: pageSeoSchema.optional(),
});

export const couponSchema = z.strictObject({
  code: text,
  type: z.enum(["percent", "flat"]),
  value: z.number().positive(),
  minOrder: z.number().nonnegative(),
  maxDiscount: z.number().positive().optional(),
  description: text,
  active: z.boolean(),
});

export const trustBadgeSchema = z.strictObject({
  icon: iconName,
  title: text,
  text: text,
});

export const sizeChartSchema = z.strictObject({
  title: text,
  subtitle: text,
  sareeSpecs: z.array(z.strictObject({ label: text, value: text })).min(1),
  blouseTableTitle: text,
  columns: z.array(text).min(3),
  rows: z.array(z.array(text).min(3)).min(1),
  note: text,
});

export const teamMemberSchema = z.strictObject({
  name: text,
  role: text,
  bio: text.optional(),
  image: imageSchema.optional(),
  sample,
});

export const testimonialSchema = z.strictObject({
  name: text,
  location: text.optional(),
  quote: text,
  rating: z.number().int().min(1).max(5),
  productTitle: text.optional(),
  sample,
});

export const faqSchema = z.strictObject({
  question: text,
  answer: text,
});

export const statSchema = z.strictObject({
  value: text,
  label: text,
  sample,
});

export const collectionsSchema = z.array(collectionSchema);
export const productsSchema = z.array(productSchema);
export const couponsSchema = z.array(couponSchema);
export const trustBadgesSchema = z.array(trustBadgeSchema);
export const teamSchema = z.array(teamMemberSchema);
export const testimonialsSchema = z.array(testimonialSchema);
export const faqsSchema = z.array(faqSchema);
export const statsSchema = z.array(statSchema);

export type Collection = z.infer<typeof collectionSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductVariant = z.infer<typeof productVariantSchema>;
export type Coupon = z.infer<typeof couponSchema>;
export type TrustBadge = z.infer<typeof trustBadgeSchema>;
export type SizeChart = z.infer<typeof sizeChartSchema>;
export type TeamMember = z.infer<typeof teamMemberSchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Stat = z.infer<typeof statSchema>;

/* -------------------------------------------------------------------------- */
/* content/legal.json                                                         */
/* -------------------------------------------------------------------------- */

export const LEGAL_KEYS = ["privacy", "terms", "refund", "shipping"] as const;
export type LegalKey = (typeof LEGAL_KEYS)[number];

export const legalSchema = z.strictObject({
  pages: z
    .array(
      z.strictObject({
        key: z.enum(LEGAL_KEYS),
        slug,
        title: text,
        description: text.max(300),
        intro: z.array(text),
        sections: z
          .array(
            z.strictObject({
              heading: text,
              paragraphs: z.array(text).default([]),
              list: z.array(text).default([]),
            }),
          )
          .min(1),
      }),
    )
    .refine(
      (pages) => LEGAL_KEYS.every((k) => pages.filter((p) => p.key === k).length === 1),
      `Exactly one page per key: ${LEGAL_KEYS.join(", ")}`,
    ),
});

export type Legal = z.infer<typeof legalSchema>;
export type LegalPage = Legal["pages"][number];

/* -------------------------------------------------------------------------- */
/* Forms                                                                      */
/* -------------------------------------------------------------------------- */

export type FormErrorCode = keyof UiStrings["form"]["errors"];
const err = (code: FormErrorCode) => ({ error: code });

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, err("required")).min(2, err("tooShort")).max(80, err("tooLong")),
  phone: z
    .string()
    .trim()
    .min(1, err("required"))
    .regex(/^\+?[\d\s\-()]{7,20}$/, err("invalidPhone")),
  email: z.union([z.literal(""), z.email(err("invalidEmail")).max(120, err("tooLong"))]),
  service: z.string().max(120, err("tooLong")),
  message: z.string().trim().min(1, err("required")).min(10, err("tooShort")).max(2000, err("tooLong")),
  consent: z.boolean().refine((v) => v, err("consent")),
  company: z.string().max(0).optional(),
});

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormValues = z.output<typeof contactFormSchema>;

export type FormKind = "contact";
export type SubmitFormResult = { ok: true } | { ok: false; error: "invalid" | "network" };
