import Link from "next/link";

import { Container, Heading, Icon, Section } from "@/components/primitives";
import { ProductCard } from "@/components/store/product-card";
import type { Product, SectionCopy } from "@/lib/schema";
import type { SectionBaseProps } from "./types";

type FeaturedProductsSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  products: Product[];
  viewAll?: { label: string; href: string };
};

export function FeaturedProductsSection({
  id,
  tone = "default",
  copy,
  products,
  viewAll,
}: FeaturedProductsSectionProps) {
  if (products.length === 0) return null;

  return (
    <Section id={id} tone={tone} contained={false} aria-labelledby={`${id}-heading`}>
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            {copy.eyebrow ? (
              <p className="text-xs font-semibold tracking-wider text-highlight uppercase">{copy.eyebrow}</p>
            ) : null}
            <Heading id={`${id}-heading`} level={2} className="mt-1">
              {copy.title}
            </Heading>
            {copy.subtitle ? <p className="mt-2 text-muted-foreground">{copy.subtitle}</p> : null}
          </div>
          {viewAll ? (
            <Link
              href={viewAll.href}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {viewAll.label}
              <Icon name="arrow-right" className="size-4" />
            </Link>
          ) : null}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
