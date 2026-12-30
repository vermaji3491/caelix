'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import type { InvitationContent } from '@/lib/invitations/model'
import { getWebsitePreviewContent } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'

export function WebsitePreview({
  image,
  sections,
  templateName,
  slug,
  content,
  locale,
  sampleContent = true,
  rsvp = true,
}: {
  image: string
  sections: string[]
  templateName: string
  slug: string
  content: InvitationContent
  locale: string
  sampleContent?: boolean
  rsvp?: boolean
}) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [active, setActive] = useState(0)
  const activeIndex = Math.min(active, Math.max(sections.length - 1, 0))
  const activeSection = sections[activeIndex] ?? sections[0] ?? 'Cover'
  const eventSection = /event|schedule|muhurtham|line-up/i.test(activeSection)
  const rsvpSection = /rsvp/i.test(activeSection)
  const preview = getWebsitePreviewContent(content, locale)
  const coverPhoto = preview.photos[0]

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
            <div className="relative aspect-[16/10]">
            <Image
              src={image}
              alt={coverPhoto?.alt[locale] ?? coverPhoto?.alt[content.defaultLocale] ?? ''}
              fill
              preload
              loading="eager"
              sizes="(min-width: 1024px) 896px, (min-width: 768px) 704px, 90vw"
              className="object-cover"
            />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-foreground/45 text-center text-background">
              <p className="text-[10px] tracking-[0.35em] uppercase">Invitation preview</p>
              <p className={cn('font-serif italic', device === 'desktop' ? 'text-5xl' : 'text-4xl')}>{preview.hosts || 'Your hosts'}</p>
              <p className="text-xs tracking-[0.2em] uppercase">
                {sampleContent ? 'Template preview · sample content' : 'Live preview · not saved'}
              </p>
              </div>
            </div>
            <nav aria-label="Sample website sections" className="no-scrollbar sticky top-0 flex gap-4 overflow-x-auto border-b bg-background/95 px-4 py-3 text-xs backdrop-blur">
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
              className="min-h-48 p-5"
            >
              <p className="mb-3 text-xs tracking-[0.2em] text-muted-foreground uppercase">{activeSection}</p>
              {eventSection ? (
                <>
                  <p className="mb-4 text-sm text-muted-foreground">
                    {preview.events.length} {preview.events.length === 1 ? 'event' : 'events'} in this invitation.
                  </p>
                  <div className={cn('grid gap-3', device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1')}>
                    {preview.events.map((event) => (
                      <div key={event.id} className="rounded-xl border p-4">
                        <p className="font-serif text-2xl">{event.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{event.dateTime}</p>
                        {event.venue && <p className="mt-1 text-sm">{event.venue}</p>}
                        {event.address && <p className="text-xs text-muted-foreground">{event.address}</p>}
                        {event.description && <p className="mt-2 text-sm">{event.description}</p>}
                        {event.mapUrl && <a className="mt-2 inline-block text-xs text-primary underline" href={event.mapUrl} target="_blank" rel="noreferrer">Map</a>}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl border bg-card p-5 text-center">
                  {activeSection.toLowerCase().includes('gallery') && preview.photos.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {preview.photos.map((photo) => (
                        <div key={photo.id} className="relative aspect-square overflow-hidden rounded-lg">
                          <Image src={photo.src} alt={photo.alt[locale] ?? photo.alt[content.defaultLocale] ?? ''} fill sizes="160px" className="object-cover" />
                        </div>
                      ))}
                    </div>
                  ) : <p className="font-serif text-2xl">{preview.hosts || 'Your invitation'}</p>}
                  <p className="max-w-sm text-sm text-muted-foreground">
                    {activeSection.toLowerCase().includes('gallery') ? '' : preview.message || (sampleContent ? 'Sample invitation content.' : 'Invitation message')}
                  </p>
                  {rsvpSection && rsvp && <span className="rounded-full bg-secondary px-4 py-1.5 text-xs">RSVP preview · responses are not saved</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
