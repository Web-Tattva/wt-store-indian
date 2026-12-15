# wt-store-indian

Web Tattva foundation template for the **Retail Store & E-commerce** family in the **Indian Traditional** style (demo: **Kaveri Heritage Silks**, Jaipur).

## Features

- **Indian Traditional Aesthetic:** 3 festive colour presets (`sindoor`, `peacock`, `saffron`), 2 Devanagari-friendly font pairings (`Eczar + Hind`, `Rozha One + Poppins`), temple-arch collection framing, and a **GSAP Rangoli/Mandala SVG line-draw divider** gated behind `<HeavyEffect>` (lazy-loaded, static SVG fallback in `lite` / `prefers-reduced-motion`).
- **Complete Storefront Pages:** Home, Shop (filters, sort, pagination), Collections by Occasion, Collection Detail, Product Detail (interactive zoom gallery, variant picker, size chart modal, WhatsApp 'Ask about this saree' button, related products), Cart Drawer (with coupon codes & free shipping progress), Checkout UI (address, delivery, mock UPI/Card/COD), Order Success, Wishlist, Search, About, Contact, FAQ, and Legal/Policy pages (Shipping, Returns, Privacy, Terms).
- **100% JSON-Driven & Static-Export Ready:** Strict zod validation (`pnpm validate`) across `content/*.json` and `data/*.json`, outputting pure static HTML/CSS/JS via `next build` (`output: 'export'`).

## Getting Started

```bash
pnpm install
pnpm validate
pnpm dev
```

### Verification Commands

```bash
pnpm validate   # Validate all JSON schemas & cross-file links/images
pnpm lint       # ESLint check
pnpm typecheck  # Next.js typegen + TypeScript strict check
pnpm build      # Validate + static export build + postbuild cleanup
```

## Screenshots

| Desktop Home | Mobile Home (360px) | Cart Drawer & Coupon |
| --- | --- | --- |
| ![Desktop Home](docs/screenshots/desktop-home.png) | ![Mobile Home](docs/screenshots/mobile-home.png) | ![Cart Drawer](docs/screenshots/cart-drawer.png) |
