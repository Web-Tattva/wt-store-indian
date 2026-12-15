import type { Metadata } from "next";

import { HeroSection } from "@/components/sections/hero-section";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getPage, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("home")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/",
  });
}

export default async function HomePage() {
  const [site, page, shared] = await Promise.all([getSite(), getPage("home"), sharedSections()]);

  return (
    <>
      <HeroSection hero={page.hero} externalLabel={site.ui.externalLinkSuffix} />
      <SectionList order={page.sections} sections={shared} />
    </>
  );
}
