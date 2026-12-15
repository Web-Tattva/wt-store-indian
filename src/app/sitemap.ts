import type { MetadataRoute } from "next";

import { getCollections, getLegalPages, getProducts, getSite } from "@/lib/data";
import { collectionPath, productPath, STATIC_ROUTES } from "@/lib/routes";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, collections, products, legalPages] = await Promise.all([
    getSite(),
    getCollections(),
    getProducts(),
    getLegalPages(),
  ]);

  const base = site.url;
  const routes = [
    ...STATIC_ROUTES,
    ...collections.map((c) => collectionPath(c.slug)),
    ...products.map((p) => productPath(p.slug)),
    ...legalPages.map((p) => `/legal/${p.slug}`),
  ];

  return routes.map((path) => ({
    url: `${base}${path === "/" ? "/" : `${path}/`}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.startsWith("/products/") ? 0.8 : 0.7,
  }));
}
