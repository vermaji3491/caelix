import Image from 'next/image'
import Link from 'next/link'
import { Globe2, Play } from 'lucide-react'
import { formatMoney, productLabel } from '@/lib/format'
import type { Template } from '@/lib/types'
import { Pill } from './cta'
import { cn } from '@/lib/utils'

export function TemplateCard({ template, className, priority }: { template: Template; className?: string; priority?: boolean }) {
  return (
    <article className={cn('group relative flex flex-col gap-4', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary ring-1 ring-border">
        <Image
          src={template.image}
          alt={`${template.name} ${productLabel[template.product].toLowerCase()} preview`}
          fill
          preload={priority}
          loading={priority ? 'eager' : 'lazy'}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <Pill tone="dark">{productLabel[template.product]}</Pill>
          {template.editorsPick ? (
            <Pill tone="gold" className="bg-card/90 backdrop-blur">Editor’s pick</Pill>
          ) : template.isNew ? (
            <Pill className="bg-card/90 backdrop-blur">New</Pill>
          ) : null}
        </div>
        {template.animated && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-xs backdrop-blur">
            <Play className="size-3 fill-current" aria-hidden="true" />
            {template.animated.durationSec}s film
          </span>
        )}
        {template.website && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-xs backdrop-blur">
            <Globe2 className="size-3" aria-hidden="true" />
            {template.website.sections.length} sections · RSVP
          </span>
        )}
        <div className="absolute inset-0 flex items-end justify-end p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-lift">
            View template
          </span>
        </div>
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-serif text-xl leading-tight font-medium">
            <Link href={`/templates/${template.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {template.name}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">
            {template.occasion} · {template.culture}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="text-sm font-medium whitespace-nowrap">{formatMoney(template.price)}</p>
          <div className="flex -space-x-1" aria-hidden="true">
            {template.palette.map((c) => (
              <span key={c} className="size-3.5 rounded-full ring-2 ring-background" style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
