'use client'

import { useState } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { getWebsiteSectionRenderer } from '@/components/layouts/registry'
import type { WebsiteLayoutKey } from '@/lib/templates/layout-keys'
import type { InvitationContent } from '@/lib/invitations/model'
import { getWebsitePreviewContent, websiteSectionKind } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'

export function WebsitePreview({
  image,
  layoutKey,
  sections,
  templateName,
  slug,
  content,
  locale,
  sampleContent = true,
  rsvp = true,
  paletteColors,
  light,
  headingFont,
  bodyFont,
}: {
  image: string
  layoutKey: WebsiteLayoutKey | string
  sections: string[]
  templateName: string
  slug: string
  content: InvitationContent
  locale: string
  sampleContent?: boolean
  rsvp?: boolean
  paletteColors?: string[]
  light?: boolean
  headingFont?: string
  bodyFont?: string
}) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [active, setActive] = useState(0)
  const activeIndex = Math.min(active, Math.max(sections.length - 1, 0))
  const activeSection = sections[activeIndex] ?? sections[0] ?? 'Cover'
  const kind = websiteSectionKind(activeSection)
  const preview = getWebsitePreviewContent(content, locale)
  const renderSection = getWebsiteSectionRenderer(layoutKey)

  return (
    <div id="website-preview" className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div role="group" aria-label="Preview device" className="flex rounded-full border bg-card p-1">
          {(['desktop', 'mobile'] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className={cn(
                'flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm capitalize',
                device === d ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
              )}
            >
              {d === 'desktop' ? <Monitor className="size-4" aria-hidden="true" /> : <Smartphone className="size-4" aria-hidden="true" />}
              {d}
            </button>
          ))}
        </div>
        <p className="hidden text-sm text-muted-foreground sm:block">
          {sampleContent ? `Sample content · ${templateName}` : `${templateName} · live preview, not saved`}
        </p>
      </div>

      <div className="flex justify-center rounded-3xl bg-secondary p-4 md:p-8">
        <div
          className={cn(
            'w-full overflow-hidden bg-background shadow-lift transition-all duration-500',
            device === 'desktop' ? 'max-w-4xl rounded-xl' : 'max-w-[320px] rounded-[2rem] border-[6px] border-foreground',
          )}
        >
          {device === 'desktop' && (
            <div className="flex items-center gap-2 border-b bg-card px-4 py-2.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="ml-3 flex-1 rounded-full bg-secondary px-3 py-1 text-center text-[11px] text-muted-foreground">
                nimantra.in/preview/{slug}
              </span>
            </div>
          )}
          <div className={cn('no-scrollbar overflow-y-auto', device === 'desktop' ? 'h-[460px]' : 'h-[560px]')}>
            <nav aria-label="Sample website sections" className="no-scrollbar sticky top-0 z-10 flex gap-4 overflow-x-auto border-b bg-background/95 px-4 py-3 text-xs backdrop-blur">
              {sections.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={activeIndex === i}
                  className={cn('shrink-0', activeIndex === i ? 'text-primary' : 'text-muted-foreground')}
                >
                  {s}
                </button>
              ))}
            </nav>
            <div
              role="region"
              aria-live="polite"
              aria-label={`${activeSection} preview`}
              className="min-h-48"
            >
              {renderSection({
                section: activeSection,
                kind,
                preview,
                content,
                locale,
                device,
                rsvp,
                sampleContent,
                image,
                paletteColors: paletteColors ?? [],
                light: Boolean(light),
                headingFont,
                bodyFont,
                templateName,
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
