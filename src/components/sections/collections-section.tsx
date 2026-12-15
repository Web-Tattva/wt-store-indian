import Link from "next/link";

import { Container, Heading, Icon, Section } from "@/components/primitives";
import { Badge } from "@/components/ui/badge";
import { collectionPath } from "@/lib/routes";
import type { Collection, SectionCopy } from "@/lib/schema";
import type { SectionBaseProps } from "./types";

type CollectionsSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  collections: Collection[];
  learnMoreLabel: string;
  viewAll?: { label: string; href: string };
};

export function CollectionsSection({
  id,
  tone = "default",
  copy,
  collections,
  learnMoreLabel,
  viewAll,
}: CollectionsSectionProps) {
  if (collections.length === 0) return null;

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

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((col) => (
            <Link
              key={col.slug}
              href={collectionPath(col.slug)}
              className="group relative flex flex-col overflow-hidden rounded-t-[2rem] rounded-b-xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                <img
                  src={col.image.src}
                  alt={col.image.alt}
                  width={col.image.width}
                  height={col.image.height}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <Badge className="absolute top-3 left-3 bg-background/90 text-foreground backdrop-blur-xs">
                  {col.occasionTag}
                </Badge>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                <div>
                  <h3 className="font-heading text-lg font-semibold group-hover:text-primary">{col.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{col.subtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-primary">
                  {learnMoreLabel}
                  <Icon name="chevron-right" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
