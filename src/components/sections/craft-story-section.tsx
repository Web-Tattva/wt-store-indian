import { Container, Heading, Section, SmartLink } from "@/components/primitives";
import { Button } from "@/components/ui/button";
import type { ImageData, Link as LinkData, SectionCopy } from "@/lib/schema";
import type { SectionBaseProps } from "./types";

type CraftStorySectionProps = SectionBaseProps & {
  copy: SectionCopy & {
    paragraphs: string[];
    cta: LinkData;
    image: ImageData;
  };
  externalLabel: string;
};

export function CraftStorySection({
  id,
  tone = "default",
  copy,
  externalLabel,
}: CraftStorySectionProps) {
  return (
    <Section id={id} tone={tone} contained={false} aria-labelledby={`${id}-heading`}>
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border bg-muted shadow-md">
          <img
            src={copy.image.src}
            alt={copy.image.alt}
            width={copy.image.width}
            height={copy.image.height}
            loading="lazy"
            className="aspect-[4/3] size-full object-cover"
          />
        </div>

        <div className="space-y-4">
          {copy.eyebrow ? (
            <p className="text-xs font-semibold tracking-wider text-highlight uppercase">{copy.eyebrow}</p>
          ) : null}
          <Heading id={`${id}-heading`} level={2} className="mt-1">
            {copy.title}
          </Heading>
          {copy.subtitle ? <p className="text-lg text-muted-foreground">{copy.subtitle}</p> : null}
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            {copy.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="pt-2">
            <Button asChild size="lg">
              <SmartLink href={copy.cta.href} externalLabel={externalLabel}>
                {copy.cta.label}
              </SmartLink>
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}
