import Image from 'next/image'
import { Container, CtaLink, Eyebrow } from '@/components/shared/cta'

export function BespokeBanner() {
  return (
    <section className="py-16 md:py-24" aria-labelledby="bespoke-heading">
      <Container>
        <div className="grid overflow-hidden rounded-3xl border bg-card shadow-soft lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto">
            <Image
              src="/images/bespoke.webp"
              alt="A designer’s hands painting an ornate arch motif in gold ink beside teal and ivory paper swatches"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center gap-6 p-8 md:p-14">
            <Eyebrow>Bespoke studio</Eyebrow>
            <h2 id="bespoke-heading" className="text-4xl leading-tight font-medium text-balance md:text-5xl">
              Something no one else will receive.
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              Work one-to-one with a Nimantra designer on a hand-illustrated suite — your family crest, your venue drawn by hand,
              your story animated. Includes a dedicated designer, mood board and up to three revision rounds.
            </p>
            <dl className="grid grid-cols-2 gap-6 border-y py-5">
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Starting from</dt>
                <dd className="mt-1 font-serif text-2xl">₹15,000</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Typical timeline</dt>
                <dd className="mt-1 font-serif text-2xl">10–14 days</dd>
              </div>
            </dl>
            <div className="flex flex-col gap-3 sm:flex-row">
              <CtaLink href="/bespoke#brief" size="lg">Share your brief</CtaLink>
              <CtaLink href="/bespoke" variant="outline" size="lg">How bespoke works</CtaLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
