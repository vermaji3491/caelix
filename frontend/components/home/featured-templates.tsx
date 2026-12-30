import { Container, CtaLink, SectionHeading } from '@/components/shared/cta'
import { TemplateCard } from '@/components/shared/template-card'
import type { Template } from '@/lib/types'

export function FeaturedTemplates({ templates }: { templates: Template[] }) {
  return (
    <section className="py-16 md:py-24" aria-labelledby="featured-heading">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="The collection"
          title={<span id="featured-heading">Templates our studio would send themselves.</span>}
          description="Each design is drawn by a named designer, tested on real phones, and ships with bilingual text layers where the tradition calls for it."
          action={<CtaLink href="/templates" variant="outline">Browse all</CtaLink>}
        />
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {templates.map((t) => (
            <TemplateCard key={t.id} template={t} />
          ))}
        </div>
      </Container>
    </section>
  )
}
