import Image from 'next/image'
import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

export interface CardText {
  kicker?: string
  title: string
  subtitle?: string
  detail?: string
}

/** Renders a template image with live text laid over its blank centre. */
export function CardFace({
  image,
  text,
  dark = true,
  className,
  sizes = '(min-width: 1024px) 40vw, 90vw',
  priority,
  fit = 'cover',
  ink,
  italic = true,
  headingFont,
  bodyFont,
  style,
}: {
  ink?: string
  italic?: boolean
  headingFont?: string
  bodyFont?: string
  image: string
  text: CardText
  dark?: boolean
  className?: string
  sizes?: string
  priority?: boolean
  fit?: 'cover' | 'contain'
  style?: CSSProperties
}) {
  return (
    <div className={cn('@container relative overflow-hidden bg-secondary', className)} style={style}>
      <Image
        src={image}
        alt=""
        fill
        sizes={sizes}
        preload={priority}
        loading={priority ? 'eager' : 'lazy'}
        className={fit === 'cover' ? 'object-cover' : 'object-contain'}
      />
      <div
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center gap-[0.6em] px-[22%] text-center',
          dark ? 'text-[#f3e6c4]' : 'text-[#2f3a2c]',
        )}
        style={{ fontSize: 'clamp(9px, 2.2cqw, 16px)', color: ink }}
      >
        {text.kicker && <p className="text-[0.75em] tracking-[0.3em] uppercase opacity-80" style={{ fontFamily: bodyFont }}>{text.kicker}</p>}
        <p className={cn('font-serif text-[2.6em] leading-[0.95]', italic && 'italic')} style={{ fontFamily: headingFont }}>{text.title}</p>
        {text.subtitle && <p className="text-[0.85em] tracking-[0.18em] uppercase" style={{ fontFamily: bodyFont }}>{text.subtitle}</p>}
        {text.detail && <p className="max-w-[18em] text-[0.8em] leading-snug opacity-80" style={{ fontFamily: bodyFont }}>{text.detail}</p>}
      </div>
    </div>
  )
}
