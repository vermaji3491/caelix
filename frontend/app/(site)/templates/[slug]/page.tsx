import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AnimatedDetail } from '@/components/product/animated-detail'
import { DigitalCardDetail } from '@/components/product/digital-card-detail'
import { WebsiteDetail } from '@/components/product/website-detail'
import { Container, SectionHeading } from '@/components/shared/cta'
import { TemplateCard } from '@/components/shared/template-card'
import { getAllTemplateSlugs, getRelatedTemplates, getTemplate, getTemplateDefinition } from '@/lib/catalog'
import { productLabel } from '@/lib/format'

export async function generateStaticParams() {
  return (await getAllTemplateSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await getTemplate((await params).slug)
  if (!t) return {}
  return { title: `${t.name} — ${productLabel[t.product]}`, description: t.summary }
}

export default async function TemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug
  const [template, definition] = await Promise.all([getTemplate(slug), getTemplateDefinition(slug)])
  if (!template || !definition) notFound()
  const related = await getRelatedTemplates(template)

  return (
    <>
      {template.product === 'digital-card' && definition.product === 'digital-card' && (
        <DigitalCardDetail template={template} definition={definition} />
      )}
      {template.product === 'animated' && definition.product === 'animated' && (
        <AnimatedDetail template={template} definition={definition} />
      )}
      {template.product === 'website' && definition.product === 'website' && (
        <WebsiteDetail template={template} definition={definition} />
      )}

      <section className="py-16" aria-labelledby="related-heading">
        <Container className="flex flex-col gap-10">
          <SectionHeading eyebrow="You may also like" title={<span id="related-heading">Pairs well with</span>} />
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((t) => (
              <TemplateCard key={t.id} template={t} />
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
