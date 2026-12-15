import type { Metadata } from "next";
import { Suspense } from "react";

import { Section } from "@/components/primitives";
import { OrderSuccessClient } from "@/components/store/order-success-client";
import { getPage, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("orderSuccess")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/order-success",
  });
}

export default async function OrderSuccessPage() {
  const page = await getPage("orderSuccess");
  return (
    <Section>
      <Suspense fallback={null}>
        <OrderSuccessClient copy={page} />
      </Suspense>
    </Section>
  );
}
