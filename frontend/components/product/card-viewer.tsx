'use client'

import { useState } from 'react'
import type { InvitationContent } from '@/lib/invitations/model'
import { previewLocaleName } from '@/lib/invitations/preview'
import { getCardPageText } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'
import { CardFace, type CardText } from './card-face'

const pageLabels = ['Cover', 'Events', 'Details', 'Message']

function toCssAspectRatio(aspectRatio: string): string {
  const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(aspectRatio)
  return match ? `${match[1]} / ${match[2]}` : '4 / 5'
}

export function CardViewer({
  image,
  pageCount,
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
  pageCount: number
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
  const pageTotal = Math.max(1, Math.min(pageCount, pageLabels.length))
  const available = Array.from({ length: pageTotal }, (_, index) => ({
    label: pageLabels[index] ?? `Page ${index + 1}`,
  }))
  const previewLocales = locales.filter(Boolean)
  const selectedLocale = locale && previewLocales.includes(locale) ? locale : previewLocales[0] ?? fallbackLocale
  const activePage = Math.min(page, Math.max(available.length - 1, 0))
  const cssAspect = toCssAspectRatio(aspectRatio)
  const ink = light ? paletteColors?.[1] : paletteColors?.[2]

  return (
    <div className="flex flex-col gap-4 md:flex-row-reverse">
      <div className="relative flex-1">
        <CardFace
          image={image}
          text={getCardPageText(content, activePage, selectedLocale) as CardText}
          dark={!light}
          ink={ink}
          headingFont={headingFont}
          bodyFont={bodyFont}
          priority
          style={{ aspectRatio: cssAspect }}
          className="w-full rounded-3xl ring-1 ring-border"
        />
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
            key={p.label}
            type="button"
            aria-pressed={activePage === i}
            onClick={() => setPage(i)}
            className="flex shrink-0 flex-col items-center gap-1.5"
          >
            <CardFace
              image={image}
              text={getCardPageText(content, i, selectedLocale) as CardText}
              dark={!light}
              ink={ink}
              headingFont={headingFont}
              bodyFont={bodyFont}
              sizes="96px"
              style={{ aspectRatio: cssAspect }}
              className={cn(
                'w-20 rounded-xl ring-1 transition-all md:w-24',
                activePage === i ? 'ring-2 ring-primary' : 'opacity-70 ring-border hover:opacity-100',
              )}
            />
            <span className={cn('text-xs', activePage === i ? 'text-foreground' : 'text-muted-foreground')}>{p.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
