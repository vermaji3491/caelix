import { Download, FileImage, MessageCircle, Printer } from 'lucide-react'
import { Container, Eyebrow } from '@/components/shared/cta'
import type { Template } from '@/lib/types'
import type { TemplateDefinition } from '@/lib/templates/model'
import { Breadcrumbs, FeatureList, MobileBuyBar, PurchaseBox, TemplateMeta } from './detail-parts'
import { TemplatePreview } from './template-preview'

const formatIcons: Record<string, typeof Download> = {
  'High-res PDF': Printer,
  PNG: FileImage,
  'WhatsApp JPG': MessageCircle,
}

export function DigitalCardDetail({
  template,
  definition,
}: {
  template: Template
  definition: Extract<TemplateDefinition, { product: 'digital-card' }>
}) {
  const d = template.digital!
  return (
    <>
      <Container className="flex flex-col gap-8 pt-6 pb-16 md:pt-10">
        <Breadcrumbs template={template} />
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <TemplatePreview definition={definition} />
          </div>
          <div className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-col gap-3">
              <Eyebrow>Digital card · {definition.spec.pageCount}-page suite</Eyebrow>
              <h1 className="text-5xl leading-none font-medium md:text-6xl">{template.name}</h1>
              <p className="text-lg leading-relaxed text-muted-foreground">{template.summary}</p>
            </div>
            <PurchaseBox template={template} />
            <TemplateMeta template={template} />
            <div className="flex flex-col gap-3">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">You receive</h2>
              <ul className="grid grid-cols-3 gap-3">
                {d.formats.map((f) => {
                  const Icon = formatIcons[f] ?? Download
                  return (
                    <li key={f} className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-4 text-center text-xs">
                      <Icon className="size-5 text-gold" aria-hidden="true" />
                      {f}
                    </li>
                  )
                })}
              </ul>
            </div>
            <FeatureList items={[...template.features, `${d.aspect} portrait`]} />
          </div>
        </div>
      </Container>
      <MobileBuyBar template={template} />
    </>
  )
}
