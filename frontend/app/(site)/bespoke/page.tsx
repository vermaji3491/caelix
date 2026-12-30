import type { Metadata } from 'next'
import Image from 'next/image'
import { BriefForm } from '@/components/bespoke/brief-form'
import { Container, CtaLink, Eyebrow, SectionHeading } from '@/components/shared/cta'

export const metadata: Metadata = {
  title: 'Bespoke invitation design',
  description: 'Commission a hand-illustrated invitation suite with a dedicated Nimantra designer.',
}

const process = [
  { title: 'Brief & call', body: 'A 30-minute call with your designer to understand your families, traditions and taste.' },
  { title: 'Mood board', body: 'Palette, motifs and typography options presented within three working days.' },
  { title: 'Design rounds', body: 'Up to three revision rounds across cards, film and website — all from one design language.' },
  { title: 'Delivery', body: 'Final files, a published website and print-ready artwork if you’d like physical cards.' },
]

const tiers = [
  { name: 'Signature', price: '₹15,000', body: 'Custom design adapted from our collection, one format, two revision rounds.' },
  { name: 'Heirloom', price: '₹35,000', body: 'Original illustration, up to three formats, three revision rounds, monogram.' },
  { name: 'Atelier', price: 'On request', body: 'Hand-painted artwork, venue illustration, multi-event film and website, print coordination.' },
]

export default function BespokePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src="/images/bespoke.webp" alt="" fill preload loading="eager" sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/60 to-foreground/10" />
        </div>
        <Container className="relative flex min-h-[560px] flex-col justify-center gap-6 py-20 text-background">
          <Eyebrow className="text-gold">Bespoke studio</Eyebrow>
          <h1 className="max-w-2xl text-5xl leading-[1.02] font-medium text-balance md:text-7xl">Designed for one family. Yours.</h1>
          <p className="max-w-xl text-lg leading-relaxed text-background/80">
            A dedicated designer, original illustration and a single design language across every card, film and website.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <CtaLink href="#brief" variant="gold" size="lg">Share your brief</CtaLink>
            <CtaLink href="#tiers" variant="ghost" size="lg" className="text-background hover:bg-background/10">See packages</CtaLink>
          </div>
        </Container>
      </section>

      <Container className="py-16 md:py-24">
        <SectionHeading eyebrow="The process" title="From first call to final file." />
        <ol className="mt-12 grid gap-8 md:grid-cols-4">
          {process.map((p, i) => (
            <li key={p.title} className="flex flex-col gap-3 border-t border-gold/50 pt-6">
              <span className="font-serif text-lg text-gold">Step {i + 1}</span>
              <h3 className="text-2xl font-medium">{p.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </li>
          ))}
        </ol>
      </Container>

      <section id="tiers" className="scroll-mt-24 bg-secondary/60 py-16 md:py-24">
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow="Packages" title="Three levels of craft." description="All prices in INR including GST. Final quotes depend on the number of events and formats." />
          <div className="grid gap-6 md:grid-cols-3">
            {tiers.map((t, i) => (
              <div key={t.name} className={i === 1 ? 'flex flex-col gap-4 rounded-3xl bg-primary p-8 text-primary-foreground shadow-lift' : 'flex flex-col gap-4 rounded-3xl border bg-card p-8'}>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase opacity-70">{t.name}</p>
                <p className="font-serif text-4xl">{t.price}</p>
                <p className="text-sm leading-relaxed opacity-80">{t.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container id="brief" className="grid scroll-mt-24 gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.5fr]">
        <div className="flex flex-col gap-4">
          <Eyebrow>Start a commission</Eyebrow>
          <h2 className="text-4xl font-medium text-balance md:text-5xl">Tell us about the celebration.</h2>
          <p className="leading-relaxed text-muted-foreground">
            Share as much or as little as you like. A designer will review your brief and suggest the right package — there’s no
            commitment until you approve a quote.
          </p>
        </div>
        <BriefForm />
      </Container>
    </>
  )
}
