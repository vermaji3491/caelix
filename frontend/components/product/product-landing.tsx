import Image from 'next/image'
import { Play } from 'lucide-react'
import { CatalogView } from '@/components/catalog/catalog-view'
import type { Facets } from '@/components/catalog/filter-panel'
import { Container, CtaLink, Eyebrow } from '@/components/shared/cta'
import { formatMoney } from '@/lib/format'
import type { Product, Template } from '@/lib/types'
import { cn } from '@/lib/utils'

function CardsVisual() {
  const cards = ['/images/tpl-south-temple.webp', '/images/tpl-royal-mughal.webp', '/images/tpl-minimal-garden.webp']
  return (
    <div className="relative mx-auto flex h-[360px] w-full max-w-md items-center justify-center md:h-[440px]">
      {cards.map((c, i) => (
        <div
          key={c}
          className={cn(
            'absolute aspect-[4/5] w-[58%] animate-rise overflow-hidden rounded-2xl shadow-lift ring-1 ring-border',
            i === 0 && '-translate-x-[35%] sm:-translate-x-[38%] -rotate-[8deg]',
            i === 1 && 'z-10',
            i === 2 && 'translate-x-[35%] sm:translate-x-[38%] rotate-[8deg]',
          )}
          style={{ animationDelay: `${i * 120}ms` }}
        >
          <Image src={c} alt="" fill sizes="260px" className="object-cover" preload={i === 1} loading={i === 1 ? 'eager' : 'lazy'} />
        </div>
      ))}
    </div>
  )
}

function AnimatedVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xs">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[2rem] bg-foreground shadow-2xl ring-8 ring-foreground">
        <Image src="/images/tpl-marigold-mehndi.webp" alt="" fill sizes="320px" className="scale-125 animate-kenburns object-cover" preload loading="eager" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-[#6b2a12]">
          <p className="animate-rise text-[10px] tracking-[0.3em] uppercase [animation-delay:400ms]">Mehndi</p>
          <p className="animate-rise font-serif text-4xl italic [animation-delay:700ms]">Ishita & Kabir</p>
        </div>
        <div className="absolute inset-x-4 bottom-4 flex gap-1" aria-hidden="true">
          {[1, 1, 0.4, 0, 0].map((v, i) => (
            <span key={i} className="h-0.5 flex-1 rounded-full bg-background/40">
              <span className="block h-full rounded-full bg-gold" style={{ width: `${v * 100}%` }} />
            </span>
          ))}
        </div>
      </div>
      <span className="absolute top-1/2 -left-6 flex size-14 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-gold-foreground shadow-lift">
        <Play className="size-5 fill-current" aria-hidden="true" />
      </span>
    </div>
  )
}

function WebsiteVisual() {
  return (
    <div className="relative mx-auto w-full max-w-lg pb-10">
      <div className="overflow-hidden rounded-xl border bg-card shadow-lift">
        <div className="flex gap-1.5 border-b px-3 py-2" aria-hidden="true">
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
        </div>
        <div className="relative aspect-[16/10]">
          <Image src="/images/venue.webp" alt="" fill sizes="520px" className="object-cover" preload loading="eager" />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-foreground/35 text-background">
            <p className="font-serif text-5xl italic">Ishita & Kabir</p>
            <p className="text-xs tracking-[0.25em] uppercase">Udaipur · February 2027</p>
          </div>
        </div>
      </div>
      <div className="absolute -right-2 bottom-0 w-[34%] overflow-hidden rounded-[1.4rem] border-4 border-foreground bg-background shadow-2xl md:-right-6">
        <div className="relative aspect-[9/16]">
          <Image src="/images/couple.webp" alt="" fill sizes="180px" className="object-cover" />
        </div>
      </div>
    </div>
  )
}

const visuals = { 'digital-card': CardsVisual, animated: AnimatedVisual, website: WebsiteVisual }

export function ProductLanding({ product, templates, facets }: { product: Product; templates: Template[]; facets: Facets }) {
  const Visual = visuals[product.type]
  const dark = product.type === 'animated'
  return (
    <>
      <section className={cn(dark && 'bg-foreground text-background')}>
        <Container className="grid items-center gap-12 py-12 md:py-20 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <Eyebrow className={dark ? 'text-gold' : undefined}>{product.name}</Eyebrow>
            <h1 className="text-5xl leading-[1.02] font-medium text-balance md:text-7xl">{product.tagline}</h1>
            <p className={cn('max-w-xl text-lg leading-relaxed', dark ? 'text-background/70' : 'text-muted-foreground')}>{product.description}</p>
            <ul className="grid max-w-lg grid-cols-2 gap-3 text-sm">
              {product.includes.map((i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
                  {i}
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <CtaLink href="#catalogue" size="lg" variant={dark ? 'gold' : 'primary'}>
                Browse {product.name.toLowerCase()}
              </CtaLink>
              <p className={cn('text-sm', dark ? 'text-background/60' : 'text-muted-foreground')}>
                From <span className={dark ? 'text-background' : 'text-foreground'}>{formatMoney(product.startingPrice)}</span> ·{' '}
                {product.delivery}
              </p>
            </div>
          </div>
          <Visual />
        </Container>
      </section>
      <Container id="catalogue" className="scroll-mt-24 pt-12 md:pt-16">
        <CatalogView templates={templates} facets={facets} lockedProduct={product.type} />
      </Container>
    </>
  )
}
