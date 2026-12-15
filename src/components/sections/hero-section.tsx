import { Container, Icon, Section, SmartLink } from "@/components/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Site } from "@/lib/schema";

type HeroSectionProps = {
  hero: Site["pages"]["home"]["hero"];
  externalLabel: string;
};

export function HeroSection({ hero, externalLabel }: HeroSectionProps) {
  return (
    <Section
      id="hero"
      size="sm"
      contained={false}
      className="relative overflow-hidden bg-gradient-to-b from-surface via-background to-background pt-8 pb-12 sm:pt-12 sm:pb-16"
      aria-labelledby="hero-heading"
    >
      {/* Subtle decorative mandala watermark */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 text-highlight/10"
      >
        <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="100" cy="100" r="64" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M100 10 L114 76 L190 100 L114 124 L100 190 L86 124 L10 100 L86 76 Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      <Container className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          {hero.eyebrow ? (
            <Badge variant="secondary" className="border-highlight/30 bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              <Icon name="sparkles" className="mr-1.5 size-3.5 text-highlight" />
              {hero.eyebrow}
            </Badge>
          ) : null}

          <h1
            id="hero-heading"
            className="font-heading text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-[3.25rem]"
          >
            {hero.title}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {hero.subtitle}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6">
              <SmartLink href={hero.primaryCta.href} externalLabel={externalLabel}>
                {hero.primaryCta.label}
                <Icon name="arrow-right" className="ml-2 size-4" />
              </SmartLink>
            </Button>
            {hero.secondaryCta ? (
              <Button asChild variant="outline" size="lg" className="h-12 px-6">
                <SmartLink href={hero.secondaryCta.href} externalLabel={externalLabel}>
                  {hero.secondaryCta.label}
                </SmartLink>
              </Button>
            ) : null}
          </div>

          {hero.highlights.length > 0 ? (
            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-medium text-muted-foreground sm:text-sm">
              {hero.highlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Icon name="circle-check" className="size-4 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="relative lg:col-span-6">
          <div className="overflow-hidden rounded-t-[3rem] rounded-b-2xl border-2 border-highlight/25 bg-muted shadow-lg">
            <img
              src={hero.image.src}
              alt={hero.image.alt}
              width={hero.image.width}
              height={hero.image.height}
              fetchPriority="high"
              className="aspect-[16/10] size-full object-cover"
            />
          </div>
          <div className="mt-3 flex items-center justify-between px-1 text-xs font-medium text-muted-foreground">
            <span>{hero.featuredTag}</span>
            <span className="text-highlight">✦ Silk Mark India</span>
          </div>
        </div>
      </Container>
    </Section>
  );
}
