import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { CtaLink, Pill } from '@/components/shared/cta'
import { formatMoney, productLabel, productPath } from '@/lib/format'
import type { Template } from '@/lib/types'
import { cn } from '@/lib/utils'

export function Breadcrumbs({ template, inverse }: { template: Template; inverse?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('text-sm', inverse ? 'text-background/60' : 'text-muted-foreground')}>
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/templates" className="hover:underline">Templates</Link>
        </li>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <li>
          <Link href={productPath[template.product]} className="hover:underline">{productLabel[template.product]}s</Link>
        </li>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <li aria-current="page" className={inverse ? 'text-background' : 'text-foreground'}>{template.name}</li>
      </ol>
    </nav>
  )
}

export function TemplateMeta({ template, inverse }: { template: Template; inverse?: boolean }) {
  const rows = [
    ['Occasion', template.occasion],
    ['Tradition', template.culture],
    ['Style', template.style],
    ['Languages', template.languages.join(', ')],
    ['Designer', template.designer],
  ]
  return (
    <dl className={cn('grid grid-cols-2 gap-x-6 gap-y-4 border-y py-6 text-sm', inverse && 'border-background/15')}>
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-0.5">
          <dt className={cn('text-xs uppercase tracking-[0.14em]', inverse ? 'text-background/50' : 'text-muted-foreground')}>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function PurchaseBox({ template, inverse, cta = 'Personalise this design' }: { template: Template; inverse?: boolean; cta?: string }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline gap-3">
        <p className="font-serif text-4xl">{formatMoney(template.price)}</p>
        <p className={cn('text-sm', inverse ? 'text-background/60' : 'text-muted-foreground')}>incl. GST · one-time</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <CtaLink href={`/editor/${template.slug}`} size="lg" variant={inverse ? 'gold' : 'primary'} className="flex-1">
          {cta}
        </CtaLink>
        <CtaLink
          href={`/checkout?template=${template.slug}`}
          size="lg"
          variant="outline"
          className={cn('flex-1', inverse && 'border-background/25 bg-transparent text-background hover:border-background/60')}
        >
          Buy now
        </CtaLink>
      </div>
      <p className={cn('text-xs leading-relaxed', inverse ? 'text-background/50' : 'text-muted-foreground')}>
        Free to personalise and preview. You only pay when you’re ready to download or publish.
      </p>
    </div>
  )
}

export function FeatureList({ items, inverse }: { items: string[]; inverse?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((f) => (
        <li key={f}>
          <Pill className={inverse ? 'bg-background/10 text-background' : 'bg-card ring-1 ring-border'}>{f}</Pill>
        </li>
      ))}
    </ul>
  )
}

export function MobileBuyBar({ template }: { template: Template }) {
  return (
    <div className="fixed inset-x-0 bottom-[calc(57px+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="flex-1">
        <p className="text-xs text-muted-foreground">{template.name}</p>
        <p className="font-medium">{formatMoney(template.price)}</p>
      </div>
      <CtaLink href={`/editor/${template.slug}`} size="md">
        Personalise
      </CtaLink>
    </div>
  )
}
