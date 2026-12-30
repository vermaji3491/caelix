import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Container, CtaLink, Eyebrow } from '@/components/shared/cta'

const quickLinks = [
  { label: 'Wedding', href: '/templates?occasion=Wedding' },
  { label: 'Mehndi', href: '/templates?occasion=Mehndi' },
  { label: 'Sangeet', href: '/templates?occasion=Sangeet' },
  { label: 'Engagement', href: '/templates?occasion=Engagement' },
  { label: 'Griha Pravesh', href: '/templates?occasion=Housewarming' },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Container className="grid items-center gap-12 pt-8 pb-16 md:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24">
        <div className="flex flex-col gap-7">
          <Eyebrow className="animate-rise">Digital invitations · Designed in India</Eyebrow>
          <h1 className="animate-rise text-5xl leading-[1.02] font-medium text-balance [animation-delay:80ms] sm:text-6xl lg:text-7xl xl:text-[5.4rem]">
            Invitations as considered as the{' '}
            <em className="font-normal text-primary italic">celebration</em> itself.
          </h1>
          <p className="max-w-xl animate-rise text-lg leading-relaxed text-pretty text-muted-foreground [animation-delay:160ms]">
            Digital cards, animated films and interactive invitation websites — crafted by Indian designers, personalised in
            minutes, and delivered to guests in Jaipur, Dubai or Toronto alike.
          </p>
          <div className="flex animate-rise flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <CtaLink href="/templates" size="lg">
              Explore templates <ArrowRight aria-hidden="true" />
            </CtaLink>
            <CtaLink href="/bespoke" variant="outline" size="lg">
              Commission bespoke
            </CtaLink>
          </div>
          <div className="flex animate-rise flex-wrap items-center gap-2 [animation-delay:320ms]">
            <span className="mr-1 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Popular</span>
            {quickLinks.map((q) => (
              <Link
                key={q.href}
                href={q.href}
                className="rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
              >
                {q.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md animate-fade lg:max-w-none">
          <div className="arch absolute -inset-3 border border-gold/60 md:-inset-4" aria-hidden="true" />
          <div className="arch relative aspect-[4/5] overflow-hidden bg-secondary shadow-lift">
            <Image
              src="/images/hero.webp"
              alt="A peacock-teal invitation suite with gold mughal arch border beside a phone showing the matching digital invitation, surrounded by marigold petals"
              fill
              preload
              loading="eager"
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="animate-kenburns object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -left-2 flex animate-rise items-center gap-3 rounded-2xl border bg-card p-3 pr-5 shadow-lift [animation-delay:600ms] md:-left-10">
            <div className="relative size-14 overflow-hidden rounded-xl">
              <Image src="/images/tpl-marigold-mehndi.webp" alt="" fill sizes="56px" className="object-cover" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Now in Animated</p>
              <p className="font-serif text-lg leading-tight">Genda Phool Mehndi</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
