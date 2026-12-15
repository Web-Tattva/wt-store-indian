import { Container, Icon, Section } from "@/components/primitives";
import type { SectionCopy, TrustBadge } from "@/lib/schema";
import type { SectionBaseProps } from "./types";

type TrustBadgesProps = SectionBaseProps & {
  copy: SectionCopy;
  badges: TrustBadge[];
};

export function TrustBadges({ id, tone = "default", copy, badges }: TrustBadgesProps) {
  if (badges.length === 0) return null;
  return (
    <Section id={id} tone={tone} size="sm" contained={false} aria-labelledby={`${id}-heading`}>
      <Container>
        <div className="mb-6 text-center">
          {copy.eyebrow ? (
            <p className="text-xs font-semibold tracking-wider text-highlight uppercase">{copy.eyebrow}</p>
          ) : null}
          <h2 id={`${id}-heading`} className="mt-1 font-heading text-2xl font-bold sm:text-3xl">
            {copy.title}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {badges.map((badge) => (
            <div
              key={badge.title}
              className="flex items-start gap-3 rounded-xl border bg-card p-4 shadow-xs"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                <Icon name={badge.icon} className="size-5" />
              </span>
              <div>
                <h3 className="font-heading text-sm font-semibold">{badge.title}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{badge.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
