import Image from 'next/image'
import type { InvitationContent } from '@/lib/invitations/model'
import type { WebsitePreviewContent, WebsiteSectionKind } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'

export interface WebsiteSectionRenderProps {
  section: string
  kind: WebsiteSectionKind
  preview: WebsitePreviewContent
  content: InvitationContent
  locale: string
  device: 'desktop' | 'mobile'
  rsvp: boolean
  sampleContent: boolean
  image: string
  paletteColors: string[]
  light: boolean
  headingFont?: string
  bodyFont?: string
  templateName: string
}

// ———————————————————————— shared section blocks ————————————————————————

function EventCards({ preview, columns, accent }: { preview: WebsitePreviewContent; columns: string; accent?: string }) {
  return (
    <div className={cn('grid gap-3', columns)}>
      {preview.events.map((event) => (
        <article key={event.id} className="rounded-xl border p-4" style={accent ? { borderColor: `${accent}55` } : undefined}>
          <p className="font-serif text-xl">{event.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{event.dateTime}</p>
          {event.venue && <p className="mt-1 text-sm">{event.venue}</p>}
          {event.address && <p className="text-xs text-muted-foreground">{event.address}</p>}
          {event.description && <p className="mt-2 text-sm">{event.description}</p>}
          {event.mapUrl && <a className="mt-2 inline-block text-xs text-primary underline" href={event.mapUrl} target="_blank" rel="noreferrer">Map</a>}
        </article>
      ))}
    </div>
  )
}

function PhotoGrid({ preview, locale, defaultLocale }: { preview: WebsitePreviewContent; locale: string; defaultLocale: string }) {
  if (!preview.photos.length) return <p className="text-sm text-muted-foreground">Photos will appear here once added to the invitation.</p>
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {preview.photos.map((photo) => (
        <div key={photo.id} className="relative aspect-square overflow-hidden rounded-lg">
          <Image src={photo.src} alt={photo.alt[locale] ?? photo.alt[defaultLocale] ?? ''} fill sizes="160px" className="object-cover" />
        </div>
      ))}
    </div>
  )
}

function RsvpNote({ rsvp }: { rsvp: boolean }) {
  if (!rsvp) return null
  return <span className="rounded-full bg-secondary px-4 py-1.5 text-xs">RSVP preview · responses are not saved</span>
}

function Placeholder({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-5 text-center">
      <span className="rounded-full border px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.28em] uppercase opacity-70">Preview only</span>
      <p className="font-serif text-xl">{title}</p>
      <p className="max-w-xs text-xs text-muted-foreground">{note}</p>
    </div>
  )
}

const EVENT_KINDS = new Set<WebsiteSectionKind>(['events', 'schedule', 'muhurtham', 'lineup', 'evening'])
const MESSAGE_KINDS = new Set<WebsiteSectionKind>(['story', 'families', 'other', 'registry', 'requests', 'faq'])

function coverBlock(preview: WebsitePreviewContent, image: string, headingFont?: string, big = 'text-5xl') {
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl">
      <Image src={image} alt="" fill sizes="(min-width: 1024px) 896px, 90vw" className="object-cover" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-foreground/45 text-center text-background">
        <p className={cn('font-serif italic', big)} style={{ fontFamily: headingFont }}>{preview.hosts || 'Your hosts'}</p>
        <p className="text-xs tracking-[0.25em] uppercase">You are invited</p>
      </div>
    </div>
  )
}

// ———————————————————————— site-palace-journal ————————————————————————
// Royal journal: centred serif, gold double rules, arch-topped media, ornamental cards.

function PalaceJournalSection(props: WebsiteSectionRenderProps) {
  const { kind, preview, section, device, rsvp, image, paletteColors, headingFont, bodyFont } = props
  const [deep, gold, ivory] = [paletteColors[0] ?? '#1f4e4a', paletteColors[1] ?? '#c9a24a', paletteColors[2] ?? '#faf6ee']
  const columns = device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'

  const heading = (text: string) => (
    <div className="flex flex-col items-center gap-2">
      <p className="text-[10px] tracking-[0.4em] uppercase" style={{ color: gold, fontFamily: bodyFont }}>{section}</p>
      <h3 className="font-serif text-3xl italic" style={{ fontFamily: headingFont, color: deep }}>{text}</h3>
      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="h-px w-10" style={{ backgroundColor: gold }} />
        <span className="text-xs" style={{ color: gold }}>❦</span>
        <span className="h-px w-10" style={{ backgroundColor: gold }} />
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-6 p-6" style={{ backgroundColor: ivory, color: deep, fontFamily: bodyFont }}>
      {kind === 'cover' && coverBlock(preview, image, headingFont)}
      {kind === 'cover' && <p className="text-center text-sm opacity-80">{preview.message}</p>}
      {EVENT_KINDS.has(kind) && (
        <>
          {heading(preview.events.length ? `${preview.events.length} ceremonies` : section)}
          <EventCards preview={preview} columns={columns} accent={gold} />
        </>
      )}
      {kind === 'travel' && (
        <>
          {heading('Travel & stay')}
          <div className="grid gap-3 text-center text-sm" style={{ gridTemplateColumns: device === 'desktop' ? '1fr 1fr' : '1fr' }}>
            {preview.events.map((event) => (
              <div key={event.id} className="rounded-xl border p-4" style={{ borderColor: `${gold}55` }}>
                <p className="font-medium">{event.venue || 'Venue'}</p>
                <p className="mt-1 text-xs opacity-75">{event.address}</p>
                {event.mapUrl && <a href={event.mapUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs underline" style={{ color: gold }}>Directions</a>}
              </div>
            ))}
          </div>
        </>
      )}
      {kind === 'gallery' && (
        <>
          {heading('Gallery')}
          <PhotoGrid preview={preview} locale={props.locale} defaultLocale={props.content.defaultLocale} />
        </>
      )}
      {kind === 'livestream' && <Placeholder title="Live stream" note="The stream link will be embedded here closer to the event." />}
      {kind === 'rsvp' && (
        <div className="flex flex-col items-center gap-4">
          {heading('Kindly respond')}
          <RsvpNote rsvp={rsvp} />
        </div>
      )}
      {MESSAGE_KINDS.has(kind) && (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-center">
          <p className="font-serif text-2xl italic" style={{ fontFamily: headingFont }}>{preview.hosts || 'Your invitation'}</p>
          <p className="text-sm leading-relaxed opacity-85">{preview.message || 'Sample invitation content.'}</p>
        </div>
      )}
      {kind === 'dresscode' && <Placeholder title="Dress code" note="Dress guidance for each ceremony will be listed here." />}
      {kind === 'requests' && <Placeholder title="Song requests" note="Guests will be able to request songs through the RSVP form." />}
      {kind === 'faq' && <Placeholder title="FAQs" note="Frequently asked questions about travel, stay and ceremonies." />}
      {kind === 'registry' && <Placeholder title="Registry" note="Registry links will be shared with confirmed guests." />}
    </div>
  )
}

// ———————————————————————— site-silk-muhurtham ————————————————————————
// South Indian silk: border strips, muhurtham countdown block, warm hierarchy.

function SilkMuhurthamSection(props: WebsiteSectionRenderProps) {
  const { kind, preview, section, device, rsvp, image, paletteColors, headingFont, bodyFont } = props
  const [maroon, gold, cream] = [paletteColors[0] ?? '#8c1c1c', paletteColors[1] ?? '#d4a43a', paletteColors[2] ?? '#f6ecd8']
  const columns = device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'
  const borderStrip = `repeating-linear-gradient(90deg, ${maroon} 0 8px, ${gold} 8px 10px, ${maroon} 10px 18px)`

  const silkHeader = (text: string) => (
    <div className="flex flex-col">
      <div className="h-2 w-full" style={{ background: borderStrip }} aria-hidden="true" />
      <div className="flex items-center justify-between px-1 py-2">
        <h3 className="font-serif text-2xl" style={{ fontFamily: headingFont, color: maroon }}>{text}</h3>
        <span className="text-[10px] tracking-[0.3em] uppercase" style={{ color: gold, fontFamily: bodyFont }}>{section}</span>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-5 p-5" style={{ backgroundColor: cream, color: maroon, fontFamily: bodyFont }}>
      {kind === 'cover' && coverBlock(preview, image, headingFont)}
      {kind === 'muhurtham' && preview.events[0] && (
        <div className="overflow-hidden rounded-xl border-2" style={{ borderColor: gold }}>
          <div className="px-4 py-3 text-center" style={{ backgroundColor: maroon, color: cream }}>
            <p className="text-[10px] tracking-[0.4em] uppercase">Muhurtham</p>
            <p className="font-serif text-3xl" style={{ fontFamily: headingFont }}>{preview.events[0].title}</p>
          </div>
          <div className="grid grid-cols-3 divide-x text-center" style={{ borderColor: `${gold}55` }}>
            {['Date', 'Time', 'Venue'].map((label, i) => {
              const parts = preview.events[0].dateTime.split(',').map((part) => part.trim()).filter(Boolean)
              const value = i === 0 ? parts.slice(0, -1).join(', ') || parts[0] : i === 1 ? parts[parts.length - 1] : preview.events[0].venue || 'TBA'
              return (
                <div key={label} className="px-2 py-3">
                  <p className="text-[9px] tracking-[0.3em] uppercase" style={{ color: gold }}>{label}</p>
                  <p className="mt-1 text-xs font-medium">{value}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {kind === 'muhurtham' && !preview.events[0] && <EventCards preview={preview} columns={columns} accent={maroon} />}
      {EVENT_KINDS.has(kind) && kind !== 'muhurtham' && (
        <>
          {silkHeader(`${preview.events.length} events`)}
          <EventCards preview={preview} columns={columns} accent={maroon} />
        </>
      )}
      {kind === 'livestream' && <Placeholder title="Live stream" note="The muhurtham broadcast link will appear here." />}
      {kind === 'rsvp' && (
        <div className="flex flex-col items-center gap-3">
          {silkHeader('RSVP')}
          <RsvpNote rsvp={rsvp} />
        </div>
      )}
      {(kind === 'families' || MESSAGE_KINDS.has(kind)) && (
        <div className="rounded-xl border p-4 text-center" style={{ borderColor: `${gold}66`, backgroundColor: '#fffdf6' }}>
          <p className="font-serif text-xl" style={{ fontFamily: headingFont }}>{preview.hosts || 'The families'}</p>
          <p className="mt-2 text-sm leading-relaxed opacity-85">{preview.message}</p>
        </div>
      )}
      {kind === 'travel' && (
        <>
          {silkHeader('Travel & stay')}
          <EventCards preview={preview} columns={columns} accent={maroon} />
        </>
      )}
      {kind === 'gallery' && (
        <>
          {silkHeader('Gallery')}
          <PhotoGrid preview={preview} locale={props.locale} defaultLocale={props.content.defaultLocale} />
        </>
      )}
      {kind === 'dresscode' && <Placeholder title="Dress code" note="Traditional silk attire is suggested for the muhurtham." />}
      {kind === 'requests' && <Placeholder title="Song requests" note="Send your favourite film songs with the RSVP." />}
      {kind === 'faq' && <Placeholder title="FAQs" note="Answers about ceremonies, travel and accommodation." />}
      {kind === 'registry' && <Placeholder title="Registry" note="Gift registry details shared after RSVP." />}
    </div>
  )
}

// ———————————————————————— site-garden-editorial ————————————————————————
// Minimal editorial: airy whitespace, left-aligned type, olive hairlines.

function GardenEditorialSection(props: WebsiteSectionRenderProps) {
  const { kind, preview, section, device, rsvp, image, paletteColors, headingFont, bodyFont } = props
  const [olive, ink] = [paletteColors[0] ?? '#7d8b6a', paletteColors[1] ?? '#2f3a2c']
  const columns = device === 'desktop' ? 'md:grid-cols-2' : 'grid-cols-1'

  const heading = (text: string) => (
    <div className="flex flex-col gap-1">
      <p className="text-[10px] font-semibold tracking-[0.35em] uppercase" style={{ color: olive, fontFamily: bodyFont }}>{section}</p>
      <h3 className="font-serif text-4xl" style={{ fontFamily: headingFont, color: ink }}>{text}</h3>
      <span className="mt-2 h-px w-16" style={{ backgroundColor: olive }} aria-hidden="true" />
    </div>
  )

  return (
    <div className="flex flex-col gap-10 p-8 md:p-12" style={{ backgroundColor: '#fbfaf6', color: ink, fontFamily: bodyFont }}>
      {kind === 'cover' && (
        <div className="flex flex-col gap-6">
          {coverBlock(preview, image, headingFont, 'text-6xl')}
          <p className="max-w-md text-base leading-relaxed opacity-80">{preview.message}</p>
        </div>
      )}
      {EVENT_KINDS.has(kind) && (
        <div className="flex flex-col gap-6">
          {heading('Schedule')}
          <div className={cn('grid gap-x-8 gap-y-6', columns)}>
            {preview.events.map((event) => (
              <div key={event.id} className="flex flex-col gap-1 border-l-2 pl-4" style={{ borderColor: olive }}>
                <p className="font-serif text-2xl" style={{ fontFamily: headingFont }}>{event.title}</p>
                <p className="text-xs tracking-wide uppercase" style={{ color: olive }}>{event.dateTime}</p>
                <p className="text-sm">{[event.venue, event.address].filter(Boolean).join(' · ')}</p>
                {event.description && <p className="text-sm opacity-75">{event.description}</p>}
                {event.mapUrl && <a href={event.mapUrl} target="_blank" rel="noreferrer" className="text-xs underline" style={{ color: olive }}>Map</a>}
              </div>
            ))}
          </div>
        </div>
      )}
      {kind === 'travel' && (
        <div className="flex flex-col gap-6">
          {heading('Travel')}
          <p className="max-w-lg text-sm leading-relaxed opacity-80">
            Venue details and directions for each celebration are listed with the schedule. Guests travelling from abroad should allow extra time for venue transfers.
          </p>
          <EventCards preview={preview} columns={columns} />
        </div>
      )}
      {kind === 'gallery' && (
        <div className="flex flex-col gap-6">
          {heading('Gallery')}
          <PhotoGrid preview={preview} locale={props.locale} defaultLocale={props.content.defaultLocale} />
        </div>
      )}
      {kind === 'rsvp' && (
        <div className="flex flex-col gap-6">
          {heading('RSVP')}
          <RsvpNote rsvp={rsvp} />
        </div>
      )}
      {kind === 'registry' && (
        <div className="flex flex-col gap-4">
          {heading('Registry')}
          <p className="max-w-md text-sm leading-relaxed opacity-80">Registry details will be shared with guests who have confirmed their attendance.</p>
        </div>
      )}
      {MESSAGE_KINDS.has(kind) && (
        <div className="flex max-w-xl flex-col gap-4">
          {heading(section)}
          <p className="font-serif text-2xl italic" style={{ fontFamily: headingFont }}>{preview.hosts || 'Your invitation'}</p>
          <p className="text-base leading-relaxed opacity-85">{preview.message}</p>
        </div>
      )}
      {kind === 'faq' && <Placeholder title="FAQs" note="Practical answers about travel, accommodation and the celebrations." />}
      {kind === 'dresscode' && <Placeholder title="Dress code" note="Garden-party attire guidance will be shared closer to the date." />}
      {kind === 'requests' && <Placeholder title="Requests" note="Dietary and song preferences can be shared with your RSVP." />}
      {kind === 'livestream' && <Placeholder title="Live stream" note="A stream link will be published nearer the event." />}
    </div>
  )
}

// ———————————————————————— site-festive-lineup ————————————————————————
// Festive sangeet: bold colour blocks, lineup rows, dress-code chips.

function FestiveLineupSection(props: WebsiteSectionRenderProps) {
  const { kind, preview, section, device, rsvp, image, paletteColors, headingFont, bodyFont } = props
  const [marigold, maroon, cream] = [paletteColors[0] ?? '#e39b1f', paletteColors[1] ?? '#a8431b', paletteColors[2] ?? '#fbf1db']
  const columns = device === 'desktop' ? 'md:grid-cols-2' : 'grid-cols-1'

  const festHeader = (text: string) => (
    <div className="rounded-xl px-4 py-3" style={{ backgroundColor: marigold }}>
      <p className="text-[10px] font-bold tracking-[0.35em] uppercase" style={{ color: cream, fontFamily: bodyFont }}>{section}</p>
      <h3 className="font-serif text-2xl" style={{ fontFamily: headingFont, color: cream }}>{text}</h3>
    </div>
  )

  return (
    <div className="flex flex-col gap-5 p-5" style={{ backgroundColor: cream, color: maroon, fontFamily: bodyFont }}>
      {kind === 'cover' && coverBlock(preview, image, headingFont)}
      {EVENT_KINDS.has(kind) && (
        <div className="flex flex-col gap-3">
          {festHeader('The line-up')}
          <ol className="flex flex-col gap-2">
            {preview.events.map((event, index) => (
              <li key={event.id} className="flex items-center gap-3 rounded-xl border-2 bg-white/60 px-4 py-3" style={{ borderColor: `${marigold}88` }}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full font-serif text-lg" style={{ backgroundColor: marigold, color: cream }}>{index + 1}</span>
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg" style={{ fontFamily: headingFont }}>{event.title}</p>
                  <p className="text-xs opacity-75">{event.dateTime} · {event.venue}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      {kind === 'dresscode' && (
        <div className="flex flex-col gap-3">
          {festHeader('Dress code')}
          <div className="flex flex-wrap gap-2">
            {['Festive colours welcome', 'Jewellery encouraged', 'Comfortable footwear'].map((chip) => (
              <span key={chip} className="rounded-full border px-3 py-1.5 text-xs font-medium" style={{ borderColor: maroon, color: maroon }}>{chip}</span>
            ))}
          </div>
          <p className="text-xs opacity-70">Guidance per ceremony will be announced closer to the date.</p>
        </div>
      )}
      {kind === 'requests' && (
        <div className="flex flex-col gap-3">
          {festHeader('Song requests')}
          <Placeholder title="Request a song" note="Share the tracks you want to dance to — the DJ reads every request." />
        </div>
      )}
      {kind === 'rsvp' && (
        <div className="flex flex-col gap-3">
          {festHeader('RSVP')}
          <div className="rounded-xl bg-white/70 p-4"><RsvpNote rsvp={rsvp} /></div>
        </div>
      )}
      {kind === 'gallery' && (
        <div className="flex flex-col gap-3">
          {festHeader('Gallery')}
          <PhotoGrid preview={preview} locale={props.locale} defaultLocale={props.content.defaultLocale} />
        </div>
      )}
      {MESSAGE_KINDS.has(kind) && (
        <div className={cn('rounded-xl p-5', columns)} style={{ backgroundColor: '#fff8ea' }}>
          <p className="font-serif text-2xl" style={{ fontFamily: headingFont }}>{preview.hosts || 'Your invitation'}</p>
          <p className="mt-2 text-sm leading-relaxed opacity-85">{preview.message}</p>
        </div>
      )}
      {kind === 'travel' && (
        <div className="flex flex-col gap-3">
          {festHeader('Travel & stay')}
          <EventCards preview={preview} columns={columns} accent={maroon} />
        </div>
      )}
      {kind === 'livestream' && <Placeholder title="Live stream" note="The performance broadcast link will be shared here." />}
      {kind === 'faq' && <Placeholder title="FAQs" note="Everything about the sangeet nights, dress codes and song requests." />}
      {kind === 'registry' && <Placeholder title="Registry" note="Registry links shared after confirmation." />}
    </div>
  )
}

// ———————————————————————— site-deco-soiree ————————————————————————
// Art deco soiree: navy sections, gold fan dividers, countdown block.

function DecoSoireeSection(props: WebsiteSectionRenderProps) {
  const { kind, preview, section, rsvp, image, paletteColors, headingFont, bodyFont } = props
  const [navy, gold, bone] = [paletteColors[0] ?? '#14213d', paletteColors[1] ?? '#c8a24c', paletteColors[2] ?? '#eae4d3']
  const fanDivider = `repeating-conic-gradient(from 180deg at 50% 100%, ${gold}00 0deg 5deg, ${gold}55 5deg 6deg)`

  const decoHeader = (text: string) => (
    <div className="flex flex-col items-center gap-2 py-2">
      <div className="h-3 w-full" style={{ background: fanDivider, maskImage: 'linear-gradient(to top, black, transparent)', WebkitMaskImage: 'linear-gradient(to top, black, transparent)' }} aria-hidden="true" />
      <p className="text-[10px] tracking-[0.45em] uppercase" style={{ color: gold, fontFamily: bodyFont }}>{section}</p>
      <h3 className="font-serif text-3xl uppercase tracking-[0.12em]" style={{ fontFamily: headingFont, color: bone }}>{text}</h3>
      <div className="h-px w-24" style={{ backgroundColor: gold }} aria-hidden="true" />
    </div>
  )

  return (
    <div className="flex flex-col gap-6 p-6" style={{ backgroundColor: navy, color: bone, fontFamily: bodyFont }}>
      {kind === 'cover' && (
        <div className="relative aspect-[16/9] w-full overflow-hidden" style={{ outline: `1px solid ${gold}` }}>
          <Image src={image} alt="" fill sizes="(min-width: 1024px) 896px, 90vw" className="object-cover" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-foreground/50 text-center" style={{ color: bone }}>
            <p className="text-[10px] tracking-[0.4em] uppercase" style={{ color: gold }}>Midnight Soirée</p>
            <p className="font-serif text-5xl italic" style={{ fontFamily: headingFont }}>{preview.hosts || 'Your hosts'}</p>
          </div>
        </div>
      )}
      {EVENT_KINDS.has(kind) && (
        <div className="flex flex-col gap-4">
          {decoHeader('The evening')}
          {preview.events[0] && (
            <div className="mx-auto flex flex-col items-center gap-1 rounded-lg border px-8 py-4 text-center" style={{ borderColor: gold }}>
              <p className="text-[9px] tracking-[0.4em] uppercase" style={{ color: gold }}>Countdown to</p>
              <p className="font-serif text-xl" style={{ fontFamily: headingFont }}>{preview.events[0].title}</p>
              <p className="text-xs tracking-[0.2em]">{preview.events[0].dateTime}</p>
            </div>
          )}
          <EventCards preview={preview} columns="grid-cols-1" />
        </div>
      )}
      {kind === 'dresscode' && (
        <div className="flex flex-col gap-4">
          {decoHeader('Dress code')}
          <div className="flex flex-wrap justify-center gap-2">
            {['Black tie', 'Gold accents', 'Evening elegance'].map((chip) => (
              <span key={chip} className="rounded-sm border px-3 py-1.5 text-[11px] tracking-[0.2em] uppercase" style={{ borderColor: `${gold}88`, color: gold }}>{chip}</span>
            ))}
          </div>
        </div>
      )}
      {kind === 'rsvp' && (
        <div className="flex flex-col items-center gap-4">
          {decoHeader('RSVP')}
          <RsvpNote rsvp={rsvp} />
        </div>
      )}
      {kind === 'travel' && (
        <div className="flex flex-col gap-4">
          {decoHeader('The venue')}
          {preview.events.map((event) => (
            <div key={event.id} className="border-l-2 pl-4" style={{ borderColor: gold }}>
              <p className="font-serif text-lg" style={{ fontFamily: headingFont }}>{event.venue}</p>
              <p className="text-xs opacity-75">{event.address}</p>
            </div>
          ))}
        </div>
      )}
      {kind === 'gallery' && (
        <div className="flex flex-col gap-4">
          {decoHeader('Gallery')}
          <PhotoGrid preview={preview} locale={props.locale} defaultLocale={props.content.defaultLocale} />
        </div>
      )}
      {MESSAGE_KINDS.has(kind) && (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-center">
          {decoHeader(section)}
          <p className="font-serif text-2xl italic" style={{ fontFamily: headingFont }}>{preview.hosts || 'Your invitation'}</p>
          <p className="text-sm leading-relaxed opacity-85">{preview.message}</p>
        </div>
      )}
      {kind === 'livestream' && <Placeholder title="Live stream" note="The evening broadcast link will appear here." />}
      {kind === 'requests' && <Placeholder title="Requests" note="Plus-one details and song requests via RSVP." />}
      {kind === 'faq' && <Placeholder title="FAQs" note="Practical details for the evening." />}
      {kind === 'registry' && <Placeholder title="Registry" note="Registry information shared after RSVP." />}
    </div>
  )
}

// ———————————————————————— invitation-site-v1 (generic fallback) ————————————————————————

function GenericSiteSection(props: WebsiteSectionRenderProps) {
  const { kind, preview, section, device, rsvp, image, sampleContent } = props
  const eventSection = EVENT_KINDS.has(kind)
  const rsvpSection = kind === 'rsvp'

  return (
    <div className="min-h-48 p-5">
      <p className="mb-3 text-xs tracking-[0.2em] text-muted-foreground uppercase">{section}</p>
      {kind === 'cover' && coverBlock(preview, image)}
      {eventSection && (
        <>
          <p className="mb-4 text-sm text-muted-foreground">
            {preview.events.length} {preview.events.length === 1 ? 'event' : 'events'} in this invitation.
          </p>
          <EventCards preview={preview} columns={device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'} />
        </>
      )}
      {kind === 'gallery' && <PhotoGrid preview={preview} locale={props.locale} defaultLocale={props.content.defaultLocale} />}
      {rsvpSection && <RsvpNote rsvp={rsvp} />}
      {MESSAGE_KINDS.has(kind) && (
        <div className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl border bg-card p-5 text-center">
          <p className="font-serif text-2xl">{preview.hosts || 'Your invitation'}</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {preview.message || (sampleContent ? 'Sample invitation content.' : 'Invitation message')}
          </p>
          {rsvpSection && <RsvpNote rsvp={rsvp} />}
        </div>
      )}
      {kind === 'travel' && <EventCards preview={preview} columns={device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'} />}
      {kind === 'livestream' && <Placeholder title="Live stream" note="The stream link will be embedded here closer to the event." />}
      {kind === 'dresscode' && <Placeholder title="Dress code" note="Dress guidance for each ceremony will be listed here." />}
      {kind === 'requests' && <Placeholder title="Song requests" note="Guests will be able to request songs through the RSVP form." />}
      {kind === 'faq' && <Placeholder title="FAQs" note="Frequently asked questions about travel, stay and ceremonies." />}
      {kind === 'registry' && <Placeholder title="Registry" note="Registry links will be shared with confirmed guests." />}
    </div>
  )
}

export const WEBSITE_SECTION_RENDERERS: Record<string, (props: WebsiteSectionRenderProps) => React.JSX.Element> = {
  'site-palace-journal': PalaceJournalSection,
  'site-silk-muhurtham': SilkMuhurthamSection,
  'site-garden-editorial': GardenEditorialSection,
  'site-festive-lineup': FestiveLineupSection,
  'site-deco-soiree': DecoSoireeSection,
  'invitation-site-v1': GenericSiteSection,
}
