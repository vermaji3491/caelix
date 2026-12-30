'use client'

import { useState } from 'react'
import { getCardPageRenderer } from '@/components/layouts/registry'
import { CARD_PAGE_LABELS, type CardPageKind } from '@/lib/templates/layout-keys'
import type { InvitationContent } from '@/lib/invitations/model'
import { previewLocaleName } from '@/lib/invitations/preview'
import { getCardPageModel } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'

function toCssAspectRatio(aspectRatio: string): string {
  const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(aspectRatio)
  return match ? `${match[1]} / ${match[2]}` : '4 / 5'
}

export function CardViewer({
  image,
  layoutKey,
  pages,
  aspectRatio = '4:5',
  locales,
  content,
  locale,
  onLocaleChange,
  light,
  paletteColors,
  headingFont,
  bodyFont,
}: {
  image: string
  layoutKey: string
  pages: CardPageKind[]
  aspectRatio?: string
  locales: string[]
  content: InvitationContent
  locale?: string
  onLocaleChange?: (locale: string) => void
  light?: boolean
  paletteColors?: string[]
  headingFont?: string
  bodyFont?: string
}) {
  const [page, setPage] = useState(0)
  const [fallbackLocale, setFallbackLocale] = useState(locales[0] ?? 'en')
  const cardRenderer = getCardPageRenderer(layoutKey)
  const pageTotal = Math.max(1, pages.length)
  const available = Array.from({ length: pageTotal }, (_, index) => ({
    kind: pages[index] ?? 'cover',
    label: CARD_PAGE_LABELS[pages[index] ?? 'cover'],
  }))
  const previewLocales = locales.filter(Boolean)
  const selectedLocale = locale && previewLocales.includes(locale) ? locale : previewLocales[0] ?? fallbackLocale
  const activePage = Math.min(page, Math.max(available.length - 1, 0))
  const active = available[activePage]
  const cssAspect = toCssAspectRatio(aspectRatio)
  const ink = light ? paletteColors?.[1] : paletteColors?.[2]

  const renderPage = (kind: CardPageKind, className: string) =>
    cardRenderer({
      page: kind,
      model: getCardPageModel(content, kind, selectedLocale),
      image,
      light: Boolean(light),
      ink,
      paletteColors: paletteColors ?? [],
      headingFont,
      bodyFont,
      className,
      style: { aspectRatio: cssAspect },
    })

  return (
    <div className="flex flex-col gap-4 md:flex-row-reverse">
      <div className="relative flex-1">
        {renderPage(active.kind, 'w-full rounded-3xl ring-1 ring-border')}
        {previewLocales.length > 1 && (
          <div role="group" aria-label="Preview language" className="absolute top-4 right-4 flex rounded-full bg-card/90 p-1 text-xs shadow-soft backdrop-blur">
            {previewLocales.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={selectedLocale === code}
                onClick={() => {
                  if (onLocaleChange) onLocaleChange(code)
                  else setFallbackLocale(code)
                }}
                className={cn('rounded-full px-3 py-1', selectedLocale === code && 'bg-primary text-primary-foreground')}
              >
                {previewLocaleName(code)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-24 md:flex-col" aria-label="Card pages">
        {available.map((p, i) => (
          <button
            key={`${p.kind}-${i}`}
            type="button"
            aria-pressed={activePage === i}
            aria-label={`Page ${i + 1}: ${p.label}`}
            onClick={() => setPage(i)}
            className="flex shrink-0 flex-col items-center gap-1.5"
          >
            {renderPage(p.kind, cn(
              'w-20 rounded-xl ring-1 transition-all md:w-24',
              activePage === i ? 'ring-2 ring-primary' : 'opacity-70 ring-border hover:opacity-100',
            ))}
            <span className={cn('text-xs', activePage === i ? 'text-foreground' : 'text-muted-foreground')}>{p.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
