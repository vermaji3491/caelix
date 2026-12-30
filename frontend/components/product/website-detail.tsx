import { ExternalLink, Lock, MapPinned, MessageSquareText, Users } from 'lucide-react'
import { Container, CtaLink, Eyebrow } from '@/components/shared/cta'
import type { Template } from '@/lib/types'
import type { TemplateDefinition } from '@/lib/templates/model'
import { Breadcrumbs, FeatureList, MobileBuyBar, PurchaseBox, TemplateMeta } from './detail-parts'
import { TemplatePreview } from './template-preview'

const capabilities = [
  { icon: Users, title: 'Guest list & RSVP', body: 'Invite guests to specific events and track responses live.' },
  { icon: MapPinned, title: 'Travel & stay', body: 'Maps, hotel blocks, airport pickups and local time zones.' },
  { icon: Lock, title: 'Private by default', body: 'Optional password and per-guest links keep details within the family.' },
  { icon: MessageSquareText, title: 'Guest messages', body: 'Blessings and wishes collected in one place for you to keep.' },
]

export function WebsiteDetail({
  template,
  definition,
}: {
  template: Template
  definition: Extract<TemplateDefinition, { product: 'website' }>
}) {
  const spec = definition.spec
  return (
    <>
      <Container className="flex flex-col gap-8 pt-6 pb-16 md:pt-10">
        <Breadcrumbs template={template} />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-3">
            <Eyebrow>Invitation website · {spec.eventCount} events</Eyebrow>
            <h1 className="text-5xl leading-none font-medium md:text-7xl">{template.name}</h1>
            <p className="text-lg leading-relaxed text-muted-foreground">{template.summary}</p>
          </div>
          {template.slug === 'udaipur-palace' ? (
            <CtaLink href="/i/ishita-kabir" variant="outline" size="lg" target="_blank">
              Open live sample <ExternalLink aria-hidden="true" />
            </CtaLink>
          ) : (
            <CtaLink href="#website-preview" variant="outline" size="lg">
              View template preview
            </CtaLink>
          )}
        </div>

        <div className="min-w-0">
          <TemplatePreview definition={definition} />
        </div>

        <div className="grid gap-12 pt-6 lg:grid-cols-[1fr_1fr]">
          <div className="flex min-w-0 flex-col gap-6">
            <h2 className="text-4xl font-medium">Everything guests need, on one link.</h2>
            <ul className="grid gap-5 sm:grid-cols-2">
              {capabilities.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex flex-col gap-2 rounded-2xl border bg-card p-5">
                  <Icon className="size-5 text-gold" aria-hidden="true" />
                  <p className="font-medium">{title}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Included sections</h3>
              <FeatureList items={spec.sections} />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-6 rounded-3xl border bg-card p-7 shadow-soft lg:sticky lg:top-28 lg:self-start">
            <PurchaseBox template={template} cta="Build my website" />
            <TemplateMeta template={template} />
            <FeatureList items={[...template.features, 'Hosted for 12 months']} />
          </div>
        </div>
      </Container>
      <MobileBuyBar template={template} />
    </>
  )
}
