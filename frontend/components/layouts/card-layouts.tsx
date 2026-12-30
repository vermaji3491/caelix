import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { CardPageKind } from '@/lib/templates/layout-keys'
import type { CardPageModel } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'

export interface CardPageRenderProps {
  page: CardPageKind
  model: CardPageModel
  image: string
  light: boolean
  ink?: string
  paletteColors: string[]
  headingFont?: string
  bodyFont?: string
  className?: string
  style?: CSSProperties
}

/** Shared page frame: positioned box, optional full-bleed artwork, themed text scale. */
export function CardPageShell({
  image,
  children,
  className,
  style,
  imageClassName,
  overlayClassName,
  sizes = '(min-width: 1024px) 40vw, 90vw',
}: {
  image?: string
  children: React.ReactNode
  className?: string
  style?: CSSProperties
  imageClassName?: string
  overlayClassName?: string
  sizes?: string
}) {
  return (
    <div className={cn('@container relative overflow-hidden', className)} style={style}>
      {image && (
        <Image src={image} alt="" fill sizes={sizes} className={cn('object-cover', imageClassName)} />
      )}
      {overlayClassName && <div className={overlayClassName} aria-hidden="true" />}
      {children}
    </div>
  )
}

function TextScale({ children, className, style }: { children: React.ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center gap-[0.6em] px-[16%] text-center', className)}
      style={{ fontSize: 'clamp(9px, 2.2cqw, 16px)', ...style }}
    >
      {children}
    </div>
  )
}

function Kicker({ children, bodyFont, light }: { children?: string; bodyFont?: string; light?: boolean }) {
  if (!children) return null
  return <p className={cn('text-[0.72em] tracking-[0.32em] uppercase', light ? 'opacity-75' : 'opacity-70')} style={{ fontFamily: bodyFont }}>{children}</p>
}

function Title({ children, headingFont, light, className }: { children: string; headingFont?: string; light?: boolean; className?: string }) {
  return (
    <p className={cn('font-serif text-[2.4em] leading-[1.02]', className)} style={{ fontFamily: headingFont, color: light ? undefined : undefined }}>
      {children}
    </p>
  )
}

function Sub({ children, bodyFont }: { children?: string; bodyFont?: string }) {
  if (!children) return null
  return <p className="max-w-[20em] text-[0.82em] leading-relaxed" style={{ fontFamily: bodyFont }}>{children}</p>
}

function Detail({ children, bodyFont, light }: { children?: string; bodyFont?: string; light?: boolean }) {
  if (!children) return null
  return <p className={cn('max-w-[18em] text-[0.78em] leading-snug', light ? 'opacity-80' : 'opacity-75')} style={{ fontFamily: bodyFont }}>{children}</p>
}

/** Renders event lines for celebration/venue/details/agenda page kinds. */
function EventLines({ model, bodyFont, numbered = false }: { model: CardPageModel; bodyFont?: string; numbered?: boolean }) {
  if (!model.events.length) return null
  return (
    <ul className="flex w-full max-w-[22em] flex-col gap-[0.55em] text-left">
      {model.events.map((event, index) => (
        <li key={index} className="flex flex-col gap-[0.15em] border-b pb-[0.55em] last:border-0" style={{ borderColor: 'currentColor', opacity: 0.9 }}>
          <span className="flex items-baseline justify-between gap-2 text-[0.8em] font-medium tracking-wide" style={{ fontFamily: bodyFont }}>
            <span>{numbered ? `${index + 1}. ` : ''}{event.title}</span>
            <span className="shrink-0 text-[0.72em] opacity-75">{event.dateTime}</span>
          </span>
          {(event.venue || event.address) && (
            <span className="text-[0.68em] opacity-70" style={{ fontFamily: bodyFont }}>
              {[event.venue, event.address].filter(Boolean).join(' · ')}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

// ———————————————————————————— card-palace-arch ————————————————————————————
// Royal palace: artwork clipped into a tall arch, ivory panel below carries the text.

function PalaceArchPage({ page, model, image, paletteColors, headingFont, bodyFont, style, className }: CardPageRenderProps) {
  const [deep, gold, ivory] = [paletteColors[0] ?? '#1f4a37', paletteColors[1] ?? '#c9a24a', paletteColors[2] ?? '#f3ead6']
  const archKinds: CardPageKind[] = ['cover', 'celebration', 'venue', 'message', 'blessing', 'gallery']
  const showArch = archKinds.includes(page)
  return (
    <CardPageShell
      className={cn('flex flex-col', className)}
      style={{ backgroundColor: ivory, color: deep, ...style }}
    >
      {showArch && (
        <div className="relative mx-auto mt-[6%] h-[46%] w-[62%]">
          <div className="absolute -inset-1 rounded-t-full border" style={{ borderColor: gold }} />
          <div className="absolute -inset-[5px] rounded-t-full border opacity-60" style={{ borderColor: gold }} />
          <div className="relative h-full w-full overflow-hidden rounded-t-full">
            <Image src={image} alt="" fill sizes="(min-width: 1024px) 30vw, 60vw" className="object-cover" />
          </div>
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-[10px]" style={{ color: gold }} aria-hidden="true">◆</span>
        </div>
      )}
      <div className="flex flex-1 flex-col items-center justify-center gap-[0.55em] px-[10%] pb-[7%] text-center" style={{ fontSize: 'clamp(9px, 2.1cqw, 15px)' }}>
        <Kicker bodyFont={bodyFont} light={false}>{model.kicker}</Kicker>
        <Title headingFont={headingFont} light={false} className="italic">{model.title}</Title>
        {model.subtitle && <p className="text-[0.8em] tracking-[0.14em]" style={{ fontFamily: bodyFont, color: gold }}>{model.subtitle}</p>}
        {page === 'celebration' || page === 'venue' || page === 'agenda' || page === 'details' ? (
          <EventLines model={model} bodyFont={bodyFont} numbered={page === 'agenda'} />
        ) : (
          <Sub bodyFont={bodyFont}>{model.detail}</Sub>
        )}
        {model.message && page !== 'message' && page !== 'blessing' && (
          <p className="mt-[0.4em] max-w-[20em] border-t pt-[0.6em] text-[0.72em] italic opacity-80" style={{ fontFamily: bodyFont, borderColor: gold }}>{model.message}</p>
        )}
      </div>
    </CardPageShell>
  )
}

// ———————————————————————————— card-silk-border ————————————————————————————
// South Indian silk: kanjeevaram-style border bands top and bottom, centred text.

function SilkBorderPage({ page, model, image, light, ink, paletteColors, headingFont, bodyFont, style, className }: CardPageRenderProps) {
  const [maroon, gold] = [paletteColors[0] ?? '#8c1c1c', paletteColors[1] ?? '#d4a43a']
  const band = `repeating-linear-gradient(90deg, ${maroon} 0 10px, ${gold} 10px 12px, ${maroon} 12px 22px)`
  const textColor = ink ?? (light ? paletteColors[1] : paletteColors[2])
  return (
    <CardPageShell
      image={image}
      className={className}
      style={style}
      overlayClassName={cn('absolute inset-0', light ? 'bg-background/15' : 'bg-foreground/25')}
    >
      <div className="absolute inset-x-0 top-0 h-[7%]" style={{ background: band }} aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-[7%]" style={{ background: band }} aria-hidden="true" />
      <div className="absolute inset-x-[4%] top-[9%] border-t border-b py-[1.5%] text-center" style={{ borderColor: `${gold}88` }} aria-hidden="true">
        <span className="text-[0.8em] tracking-[0.4em]" style={{ color: gold }}>▲</span>
      </div>
      <TextScale className="h-full justify-center gap-[0.7em] pt-[4%] pb-[4%]" style={{ color: textColor }}>
        <Kicker bodyFont={bodyFont} light={!light}>{model.kicker}</Kicker>
        <Title headingFont={headingFont} light={!light} className="text-[2.7em]">{model.title}</Title>
        {model.subtitle && <p className="text-[0.8em] tracking-[0.22em] uppercase" style={{ fontFamily: bodyFont, color: gold }}>{model.subtitle}</p>}
        {['celebration', 'venue', 'details', 'agenda'].includes(page) ? (
          <EventLines model={model} bodyFont={bodyFont} numbered={page === 'agenda'} />
        ) : (
          <Sub bodyFont={bodyFont}>{model.detail}</Sub>
        )}
        {model.message && !['message', 'blessing'].includes(page) && (
          <p className="max-w-[18em] text-[0.75em] italic" style={{ fontFamily: bodyFont }}>{model.message}</p>
        )}
      </TextScale>
    </CardPageShell>
  )
}

// ———————————————————————————— card-editorial-minimal ————————————————————————————
// Minimal luxury: ivory ground, left-aligned editorial type, hairline rules, small artwork.

function EditorialMinimalPage({ page, model, image, paletteColors, headingFont, bodyFont, style, className }: CardPageRenderProps) {
  const [olive, ink] = [paletteColors[0] ?? '#7d8b6a', paletteColors[1] ?? '#2f3a2c']
  const ivory = paletteColors[2] ?? '#fbfaf6'
  return (
    <CardPageShell className={cn('flex flex-col', className)} style={{ backgroundColor: ivory, color: ink, ...style }}>
      {page === 'cover' && (
        <div className="relative mx-auto mt-[9%] h-[30%] w-[46%] overflow-hidden rounded-full ring-1" style={{ ['--tw-ring-color' as string]: olive }}>
          <Image src={image} alt="" fill sizes="(min-width: 1024px) 20vw, 46vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col justify-center gap-[0.7em] px-[9%] pb-[8%] text-left" style={{ fontSize: 'clamp(9px, 2cqw, 15px)' }}>
        <div className="flex items-center gap-[0.8em]">
          <span className="h-px w-[2.2em]" style={{ backgroundColor: olive }} aria-hidden="true" />
          <Kicker bodyFont={bodyFont}>{model.kicker}</Kicker>
        </div>
        <Title headingFont={headingFont} light={false} className="text-left text-[2.5em] not-italic">{model.title}</Title>
        {model.subtitle && <p className="text-[0.78em] tracking-[0.18em] uppercase" style={{ fontFamily: bodyFont, color: olive }}>{model.subtitle}</p>}
        <span className="my-[0.3em] h-px w-full" style={{ backgroundColor: `${olive}55` }} aria-hidden="true" />
        {['celebration', 'venue', 'details', 'agenda'].includes(page) ? (
          <EventLines model={model} bodyFont={bodyFont} numbered={page === 'agenda'} />
        ) : (
          <Sub bodyFont={bodyFont}>{model.detail}</Sub>
        )}
        {model.message && !['message', 'blessing'].includes(page) && (
          <p className="mt-[0.3em] max-w-[22em] text-[0.75em] leading-relaxed" style={{ fontFamily: bodyFont }}>{model.message}</p>
        )}
      </div>
    </CardPageShell>
  )
}

// ———————————————————————————— card-doorway-blessing ————————————————————————————
// Housewarming: toran swag edge, doorway arch artwork, warm blessing text.

function DoorwayBlessingPage({ page, model, image, paletteColors, headingFont, bodyFont, style, className }: CardPageRenderProps) {
  const [teal, gold, cream] = [paletteColors[0] ?? '#1f4e4a', paletteColors[1] ?? '#c79a3c', paletteColors[2] ?? '#faf6ee']
  const textColor = teal
  const archKinds: CardPageKind[] = ['cover', 'details']
  return (
    <CardPageShell className={cn('flex flex-col', className)} style={{ backgroundColor: cream, color: textColor, ...style }}>
      <div
        className="h-[9%] w-full"
        style={{ backgroundImage: `radial-gradient(circle at 8px -2px, ${gold} 7px, transparent 8px)`, backgroundSize: '16px 18px', backgroundRepeat: 'repeat-x' }}
        aria-hidden="true"
      />
      {archKinds.includes(page) && (
        <div className="relative mx-auto mt-[4%] h-[44%] w-[58%]">
          <div className="absolute -inset-[6px] rounded-t-full border-2" style={{ borderColor: gold }} />
          <div className="relative h-full w-full overflow-hidden rounded-t-full">
            <Image src={image} alt="" fill sizes="(min-width: 1024px) 28vw, 58vw" className="object-cover" />
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col items-center justify-center gap-[0.6em] px-[12%] pb-[6%] text-center" style={{ fontSize: 'clamp(9px, 2.1cqw, 15px)' }}>
        <Kicker bodyFont={bodyFont}>{model.kicker}</Kicker>
        <Title headingFont={headingFont} light={false} className="italic">{model.title}</Title>
        {model.subtitle && <p className="text-[0.8em] tracking-[0.16em]" style={{ fontFamily: bodyFont, color: gold }}>{model.subtitle}</p>}
        {['details', 'agenda', 'celebration'].includes(page) ? (
          <EventLines model={model} bodyFont={bodyFont} numbered={page === 'agenda'} />
        ) : (
          <Sub bodyFont={bodyFont}>{model.detail}</Sub>
        )}
        {model.message && !['message', 'blessing'].includes(page) && (
          <p className="max-w-[20em] text-[0.78em] italic" style={{ fontFamily: bodyFont }}>{model.message}</p>
        )}
        <span className="mt-[0.4em] text-[1em]" style={{ color: gold }} aria-hidden="true">❖</span>
      </div>
    </CardPageShell>
  )
}

// ———————————————————————————— card-noir-grid ————————————————————————————
// Modern corporate: matte black, strict grid, gold rules, laurel monogram, uppercase tracking.

function NoirGridPage({ page, model, paletteColors, headingFont, bodyFont, style, className }: CardPageRenderProps) {
  const [black, gold, bone] = [paletteColors[0] ?? '#1b1b1d', paletteColors[1] ?? '#c3a25d', paletteColors[2] ?? '#ece7dc']
  const mono = model.hosts.split('&').map((part) => part.trim().charAt(0)).join('')
  return (
    <CardPageShell className={cn('flex flex-col', className)} style={{ backgroundColor: black, color: bone, ...style }}>
      <div className="grid flex-1 grid-rows-[auto_1fr_auto] px-[7%] py-[6%]" style={{ fontSize: 'clamp(8px, 1.9cqw, 14px)' }}>
        <div className="flex items-center justify-between border-b pb-[0.8em] text-[0.68em] tracking-[0.34em] uppercase" style={{ borderColor: `${gold}66`, fontFamily: bodyFont }}>
          <span>{model.kicker}</span>
          <span style={{ color: gold }}>❦</span>
        </div>
        <div className="flex flex-col items-center justify-center gap-[0.7em] text-center">
          {page === 'cover' && (
            <span className="font-serif text-[3em] leading-none" style={{ fontFamily: headingFont, color: gold }}>{mono || 'N'}</span>
          )}
          <Title headingFont={headingFont} light={false} className="text-[2.3em] uppercase tracking-[0.08em]">{model.title}</Title>
          {model.subtitle && <p className="text-[0.72em] tracking-[0.3em] uppercase" style={{ fontFamily: bodyFont, color: gold }}>{model.subtitle}</p>}
          {['celebration', 'venue', 'details', 'agenda'].includes(page) ? (
            <EventLines model={model} bodyFont={bodyFont} numbered={page === 'agenda'} />
          ) : (
            <Sub bodyFont={bodyFont}>{model.detail}</Sub>
          )}
        </div>
        <div className="flex items-center justify-between border-t pt-[0.8em] text-[0.68em] tracking-[0.3em] uppercase" style={{ borderColor: `${gold}66`, fontFamily: bodyFont }}>
          <span>{model.hosts}</span>
          <span style={{ color: gold }}>{model.message ? 'RSVP' : ''}</span>
        </div>
      </div>
    </CardPageShell>
  )
}

// ———————————————————————————— card-suite-v1 (generic fallback) ————————————————————————————

function GenericCardPage({ page, model, image, light, ink, paletteColors, headingFont, bodyFont, style, className }: CardPageRenderProps) {
  const textColor = ink ?? (light ? paletteColors?.[1] : paletteColors?.[2])
  return (
    <CardPageShell
      image={image}
      className={className}
      style={style}
      overlayClassName={cn('absolute inset-0', light ? 'bg-background/10' : 'bg-foreground/20')}
    >
      <TextScale className="h-full justify-center gap-[0.6em]" style={{ color: textColor }}>
        <Kicker bodyFont={bodyFont} light={!light}>{model.kicker}</Kicker>
        <Title headingFont={headingFont} light={!light} className="italic">{model.title}</Title>
        {model.subtitle && <p className="text-[0.85em] tracking-[0.18em] uppercase" style={{ fontFamily: bodyFont }}>{model.subtitle}</p>}
        {['celebration', 'venue', 'details', 'agenda'].includes(page) ? (
          <EventLines model={model} bodyFont={bodyFont} numbered={page === 'agenda'} />
        ) : (
          <Detail bodyFont={bodyFont} light={!light}>{model.detail}</Detail>
        )}
      </TextScale>
    </CardPageShell>
  )
}

export const CARD_PAGE_RENDERERS: Record<string, (props: CardPageRenderProps) => React.JSX.Element> = {
  'card-palace-arch': PalaceArchPage,
  'card-silk-border': SilkBorderPage,
  'card-editorial-minimal': EditorialMinimalPage,
  'card-doorway-blessing': DoorwayBlessingPage,
  'card-noir-grid': NoirGridPage,
  'card-suite-v1': GenericCardPage,
}
