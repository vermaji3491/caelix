import { Music2 } from 'lucide-react'
import { Container, Eyebrow } from '@/components/shared/cta'
import type { Template } from '@/lib/types'
import type { TemplateDefinition } from '@/lib/templates/model'
import { Breadcrumbs, FeatureList, MobileBuyBar, PurchaseBox, TemplateMeta } from './detail-parts'
import { TemplatePreview } from './template-preview'

export function AnimatedDetail({
  template,
  definition,
}: {
  template: Template
  definition: Extract<TemplateDefinition, { product: 'animated' }>
}) {
  const spec = definition.spec
  return (
    <>
      <section className="bg-foreground text-background">
        <Container className="flex flex-col gap-8 pt-6 pb-16 md:pt-10">
          <Breadcrumbs template={template} inverse />
          <div className="grid items-start gap-12 lg:grid-cols-[1.3fr_1fr]">
            <div className="min-w-0">
              <TemplatePreview definition={definition} />
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <div className="flex flex-col gap-3">
                <Eyebrow className="text-gold">Animated invitation · {spec.durationSeconds} seconds</Eyebrow>
                <h1 className="text-5xl leading-none font-medium md:text-6xl">{template.name}</h1>
                <p className="text-lg leading-relaxed text-background/70">{template.summary}</p>
              </div>
              <PurchaseBox template={template} inverse cta="Personalise this film" />
              <TemplateMeta template={template} inverse />
              <FeatureList items={template.features} inverse />
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid gap-12 py-16 md:py-20 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6">
          <h2 className="text-4xl font-medium">Scene by scene</h2>
          <ol className="flex flex-col">
            {spec.scenes.map((s, i) => (
              <li key={s} className="flex items-center gap-5 border-b py-4">
                <span className="w-16 font-serif text-lg text-gold tabular-nums">
                  0:{String(Math.round((spec.durationSeconds / spec.scenes.length) * i)).padStart(2, '0')}
                </span>
                <span className="text-lg">{s}</span>
                <span className="ml-auto text-sm text-muted-foreground">Editable text</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex min-w-0 flex-col gap-4 rounded-3xl border bg-card p-7">
          <Music2 className="size-6 text-gold" aria-hidden="true" />
          <h2 className="text-3xl font-medium">Music, licensed</h2>
          <p className="leading-relaxed text-muted-foreground">
            {spec.hasMusic
              ? 'Track names are sample options only; audio playback and licensed music are not connected in this prototype.'
              : 'This template has no music track. Audio playback is not connected in this prototype.'}
          </p>
          {spec.hasMusic && (
            <ul className="flex flex-col gap-2 text-sm">
              {['Shehnai at dawn', 'Sitar — Raag Yaman', 'Solo piano — Promise'].map((m) => (
                <li key={m} className="flex items-center justify-between rounded-xl bg-secondary px-4 py-3">
                  {m}
                  <span className="text-xs text-muted-foreground">Sample track · no audio</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
      <MobileBuyBar template={template} />
    </>
  )
}
