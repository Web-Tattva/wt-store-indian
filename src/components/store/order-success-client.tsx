"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/ui/button";
import type { Site } from "@/lib/schema";

export function OrderSuccessClient({ copy }: { copy: Site["pages"]["orderSuccess"] }) {
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref") ?? `${copy.orderPrefix}-8492A`;
  const method = searchParams.get("method") ?? "UPI";

  return (
    <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center shadow-sm sm:p-12">
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
        <Icon name="circle-check" className="size-9" />
      </div>
      <p className="text-xs font-semibold tracking-wider text-highlight uppercase">{copy.eyebrow}</p>
      <h1 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">{copy.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy.message}</p>

      <dl className="mt-6 grid gap-3 rounded-xl border bg-surface/60 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">{copy.referenceLabel}</dt>
          <dd className="font-heading text-base font-bold text-primary">{refCode}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{copy.paymentLabel}</dt>
          <dd className="font-medium">{method}</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href={copy.primaryCta.href}>{copy.primaryCta.label}</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href={copy.secondaryCta.href}>{copy.secondaryCta.label}</Link>
        </Button>
      </div>
    </div>
  );
}
