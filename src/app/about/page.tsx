import type { Metadata } from "next";

import { Card, Grid, Icon, Image, Section, SectionHeading } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getPage, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [site, page] = await Promise.all([getSite(), getPage("about")]);
  return pageMetadata(site, {
    title: page.seo.title,
    description: page.seo.description,
    path: "/about",
  });
}

export default async function AboutPage() {
  const [site, page, shared] = await Promise.all([getSite(), getPage("about"), sharedSections()]);

  return (
    <>
      <PageHeader
        title={page.header.title}
        subtitle={page.header.subtitle}
        breadcrumbs={[{ name: site.ui.home, path: "/" }, { name: page.header.title, path: "/about" }]}
        breadcrumbLabel={site.ui.breadcrumb}
      />

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="font-heading text-3xl font-bold">{page.story.title}</h2>
            <div className="space-y-3 leading-relaxed text-muted-foreground">
              {page.story.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          {page.story.image ? (
            <div className="overflow-hidden rounded-2xl border shadow-md">
              <Image image={page.story.image} sizes="(max-width: 1024px) 100vw, 50vw" className="aspect-[4/3] w-full object-cover" />
            </div>
          ) : null}
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading
          eyebrow={page.values.eyebrow}
          title={page.values.title}
          subtitle={page.values.subtitle}
          align="center"
          className="mb-10"
        />
        <Grid cols={3}>
          {page.values.items.map((item) => (
            <Card key={item.title} className="gap-3 p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon name={item.icon} className="size-5" />
              </span>
              <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </Card>
          ))}
        </Grid>
      </Section>

      <SectionList order={page.sections} sections={shared} />
    </>
  );
}
