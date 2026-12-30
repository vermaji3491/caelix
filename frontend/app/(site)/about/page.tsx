import type { Metadata } from 'next'
import Image from 'next/image'
import { Container, CtaLink, SectionHeading } from '@/components/shared/cta'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = { title: 'About', description: 'Nimantra is a digital invitation studio rooted in Indian craft and built for celebrations everywhere.' }

const values = [
  { title: 'Rooted in craft', body: 'Our motifs come from jharokhas, kolams, alpona and temple borders — drawn by designers who grew up with them.' },
  { title: 'Respectful of tradition', body: 'Ceremony order, muhurtham timings and family names are first-class details, never an afterthought.' },
  { title: 'Ready for the world', body: 'Guests in Dubai, London and Toronto get time-zone aware schedules and links that just work.' },
]

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Nimantra"
        title={
          <>
            <em className="text-primary italic">Nimantran</em> means invitation. We think it should feel like one.
          </>
        }
        description="We’re a studio of illustrators, typographers and engineers building the invitation platform we wanted for our own families’ weddings."
      />
      <Container className="grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <Image src="/images/bespoke.webp" alt="A Nimantra designer painting an arch motif in gold ink" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-5">
          <SectionHeading eyebrow="Our view" title="Digital shouldn’t mean disposable." />
          <p className="leading-relaxed text-muted-foreground">
            Most invitations today travel by WhatsApp. That’s no reason for them to look like flyers. We design every template
            at print quality, then engineer it to load fast on any phone, in any country.
          </p>
        </div>
      </Container>
      <section className="bg-secondary/60 py-16 md:py-24">
        <Container className="grid gap-10 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="flex flex-col gap-3 border-t border-gold/50 pt-6">
              <h3 className="text-3xl font-medium">{v.title}</h3>
              <p className="leading-relaxed text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </Container>
      </section>
      <Container className="flex flex-col items-center gap-5 py-20 text-center">
        <h2 className="text-4xl font-medium text-balance md:text-5xl">Are you an invitation designer?</h2>
        <p className="max-w-lg text-muted-foreground">We’re building a designer programme for illustrators across India and abroad.</p>
        <CtaLink href="/contact?topic=designer" variant="outline" size="lg">Get in touch</CtaLink>
      </Container>
    </>
  )
}
