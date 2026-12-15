# wt-store-indian: Retail Store & E-commerce, "Indian Traditional"

A Web Tattva **foundation template** created from `wt-base` for the **Retail Store & E-commerce** family in the **Indian Traditional** style: festive colour palette, mandala & rangoli SVG line-draw dividers (GSAP via `<HeavyEffect>`), Devanagari-friendly typography, and occasion-driven collections.

The demo is a fictional saree house (**Kaveri Heritage Silks**, Johari Bazaar, Jaipur, INR prices). Client sites and other niches are made by editing only `content/*.json`, `data/*.json`, `public/images/`, and theme tokens.

Frontend only: cart, wishlist, coupon codes, search, and checkout are UI-only (`localStorage` + mock responses).

## Niches this template suits

Any Indian retail or e-commerce store where heritage, craftsmanship, gifting, or festive occasions matter (32+ categories):

- **Apparel & Jewellery:** Saree shops (demo), boutiques, clothing stores, jewellery stores, artificial jewellery stores, footwear stores, watch shops, optical stores.
- **Festive, Food & Gifting:** Sweet shops and mithai stores, gift shops, invitation designers, florists, organic food stores, grocery stores.
- **Home, Craft & Lifestyle:** Handicraft stores, home decor stores, furniture stores, mattress stores, kitchenware stores, bookstores, stationery shops, toy shops, sports shops, plant nurseries, organic farms, landscaping nurseries, pet shops, pet supply stores, pharmacies, electronics stores, automobile accessories stores, printing & publishing companies.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript strict · Tailwind CSS 4 · shadcn/ui (Radix Dialog/Sheet/Accordion/Checkbox) · next/font (Devanagari + Latin) · zod 4 · react-hook-form · GSAP (lazy-loaded via `<HeavyEffect>`) · Lenis (optional) · pnpm.

## Rules (do not break these)

1. **No business text inside components.** Every readable string comes from `content/site.json`, `content/legal.json`, or `data/*.json`.
2. **All data access goes through `src/lib/data.ts`.** Pages and components never import JSON files directly.
3. **Strict zod schemas** in `src/lib/schema.ts`. Unknown keys fail `pnpm validate`.
4. **Static-export safe.** Every dynamic route (`/collections/[slug]`, `/products/[slug]`, `/legal/[slug]`) implements `generateStaticParams` and `dynamicParams = false`.
5. **Performance & motion budget.** `<RangoliDivider>` renders a crisp static SVG poster first and lazy-loads GSAP line-draw via `<HeavyEffect>` only when `features.lite` is false, `prefers-reduced-motion` is off, and `saveData` is off.

## Switching the colour preset and font pairing

- **Colour:** `content/site.json` → `theme.colorPreset`:
  - `"sindoor"` (default): Vermilion Crimson primary & Antique Gold highlight on warm ivory (sarees, bridal, mithai, invitation designers).
  - `"peacock"`: Royal Peacock Teal primary & Antique Brass highlight (boutiques, jewellery, handicrafts, home decor).
  - `"saffron"`: Sacred Saffron Marigold primary & Deep Maroon highlight (festive gifting, florists, organic stores).
  Presets live in `COLOR_PRESETS` in `src/theme/tokens.ts` and `COLOR_PRESET_NAMES` in `src/theme/presets.ts`.
- **Fonts (Devanagari-friendly):** change the single import in `src/theme/fonts.ts`:
  - `./font-pairings/heritage` (default): `Eczar` headings + `Hind` body (`latin` + `devanagari`).
  - `./font-pairings/festive`: `Rozha One` display headings + `Poppins` body (`latin` + `devanagari`).

## Sections (`src/components/sections/`)

Sections are reordered or removed per page via `content/site.json` → `pages.<page>.sections`. `SectionList` (`src/components/sections/registry.tsx`) alternates `default` / `surface` backgrounds automatically.

| Key | Component | Props (besides `id`, `tone`) | Data source |
| --- | --- | --- | --- |
| `trustBadges` | `TrustBadges` | `copy`, `badges` | `data/trust-badges.json` |
| `collections` | `CollectionsSection` | `copy`, `collections`, `learnMoreLabel`, `viewAll?` | `data/collections.json` |
| `rangoliDivider` | `RangoliDivider` | *(uses `<HeavyEffect effect="rangoli">`)* | — |
| `featuredProducts` | `FeaturedProductsSection` | `copy`, `products`, `viewAll?` | `data/products.json` |
| `craftStory` | `CraftStorySection` | `copy` (`paragraphs`, `cta`, `image`), `externalLabel` | `site.json` → `blocks.craftStory` |
| `stats` | `StatsBand` | `stats`, `title` | `data/stats.json` |
| `reviews` | `Testimonials` | `testimonials`, `sampleLabel` | `data/testimonials.json` |
| `team` | `TeamGrid` | `team`, `sampleLabel` | `data/team.json` |
| `faq` | `FaqList` | `faqs`, `headingLevel` | `data/faqs.json` |
| `cta` | `CtaBand` | `title`, `subtitle`, `primary`, `secondary`, `externalLabel` | `site.json` → `blocks.cta` |

### Family UI blocks (`src/components/store/`)

- `ProductCard`: 3:4 portrait card with hover image swap (`images[0]` ↔ `images[1]`), Quick View trigger, inline variant swatch picker, wishlist heart toggle, and Add to Bag button.
- `QuickViewModal`: Variant selector, INR price, Add to Bag, and WhatsApp 'Ask about this product' button.
- `CartDrawer`: Slide-over mini-cart with quantity controls, item removal, free shipping progress bar, coupon field (`data/coupons.json`), and Checkout link.
- `ProductGallery`: Multi-thumbnail gallery with interactive hover/tap zoom.
- `ProductDetailClient` & `SizeChartModal`: Variant picker, Buy Now, Wishlist, Size & Blouse Chart modal, and WhatsApp product enquiry button.
- `ShopCatalog`: Client-side filterable (collection, fabric, price range, in-stock), sortable, paginated grid.

## Pages and routes

`/` · `/shop` · `/collections` · `/collections/[slug]` · `/products/[slug]` · `/checkout` · `/order-success` · `/wishlist` · `/search` · `/about` · `/contact` · `/faq` · `/legal/[slug]` (privacy, terms, refund, shipping) · `404`

## JSON files to edit when adapting to a new niche

| File | What to change |
| --- | --- |
| `content/site.json` | Business info, contact, nav, footer, SEO, `theme.colorPreset`, `features.lite`, `blocks` copy, `pages` copy & section order, `ui.store` labels |
| `content/legal.json` | Privacy, terms, returns/refund, and shipping policy templates |
| `data/collections.json` | Occasion or category collections (`slug`, `title`, `occasionTag`, `image`, `featured`) |
| `data/products.json` | Products (`sku`, `price`, `compareAtPrice`, `images` [min 2 for hover swap], `variants`, `fabric`, `weave`, `occasion`, `highlights`) |
| `data/coupons.json` | Promo codes (`code`, `type`, `value`, `minOrder`, `maxDiscount`, `active`) |
| `data/trust-badges.json` | Trust strip items (COD, returns, secure payment, certifications) |
| `data/size-chart.json` | Product dimensions and measurement reference table |
| `data/stats.json`, `data/team.json`, `data/testimonials.json`, `data/faqs.json` | Stats, team, reviews (`sample: true` until real), and FAQs |
| `public/images/` | WebP product and editorial images (`pnpm images`, `<= 200 KB` each) |
