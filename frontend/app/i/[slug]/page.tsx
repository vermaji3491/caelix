import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarPlus, ChevronDown, Hotel, MapPin, Plane, Shirt } from 'lucide-react'
import { LogoMark } from '@/components/brand/logo'
import { Countdown, LocalTime } from '@/components/invite/countdown'
import { RsvpForm } from '@/components/invite/rsvp-form'
import { FaqList } from '@/components/shared/faq-list'
import { demoEvents } from '@/lib/data/account'

const invites: Record<string, { couple: [string, string]; city: string; date: string }> = {
  'ishita-kabir': { couple: ['Ishita', 'Kabir'], city: 'Udaipur', date: '2027-02-14T18:00:00+05:30' },
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const inv = invites[(await params).slug]
  if (!inv) return {}
  return {
    title: { absolute: `${inv.couple[0]} & ${inv.couple[1]} · ${inv.city} 2027` },
    description: `You’re invited to celebrate ${inv.couple[0]} & ${inv.couple[1]} in ${inv.city}.`,
    robots: { index: false },
  }
}

const sections = ['Story', 'Events', 'Travel', 'Gallery', 'RSVP', 'FAQs']

const hotels = [
  { name: 'Lakeview Haveli', note: 'Room block held until 10 Jan · 6 min from venue' },
  { name: 'The Aravali Residency', note: 'Shuttle provided to all events' },
]

const inviteFaqs = [
  { q: 'Is there a dress code?', a: 'Each event lists a suggested dress code. Comfortable footwear is recommended for the garden events.' },
  { q: 'Will there be transport between venues?', a: 'Yes — shuttles run from both partner hotels 45 minutes before each event.' },
  { q: 'Can we bring children?', a: 'Of course. Please include them in your party size so we can plan seating and meals.' },
]

export default async function PublishedInvitationPage({ params }: { params: Promise<{ slug: string }> }) {
  const inv = invites[(await params).slug]
  if (!inv) notFound()
  const [a, b] = inv.couple

  return (
    <div className="bg-background">
      <header className="relative flex min-h-dvh flex-col overflow-hidden text-background">
        <Image src="/images/couple.webp" alt={`${a} and ${b} walking through a palace courtyard`} fill preload loading="eager" sizes="100vw" className="animate-kenburns object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/40 via-foreground/20 to-foreground/80" />
        <div className="relative flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          <p className="animate-rise text-xs tracking-[0.4em] uppercase">Together with their families</p>
          <h1 className="animate-rise font-serif text-7xl leading-[0.9] font-normal italic [animation-delay:150ms] md:text-9xl">
            {a} <span className="text-gold not-italic">&</span> {b}
          </h1>
          <p className="animate-rise text-sm tracking-[0.3em] uppercase [animation-delay:300ms]">12 – 15 February 2027 · {inv.city}, India</p>
          <div className="mt-6 animate-rise [animation-delay:450ms]">
            <Countdown target={inv.date} />
          </div>
          <a href="#rsvp" className="mt-4 animate-rise rounded-full bg-background px-7 py-3 text-sm font-medium text-foreground [animation-delay:600ms]">
            RSVP by 20 January
          </a>
        </div>
        <a href="#story" className="relative mx-auto mb-8 flex flex-col items-center gap-1 text-xs tracking-[0.2em] uppercase opacity-80">
          Scroll
          <ChevronDown className="size-4 animate-bounce" aria-hidden="true" />
        </a>
      </header>

      <nav aria-label="Invitation sections" className="no-scrollbar sticky top-0 z-30 flex justify-start gap-6 overflow-x-auto border-b bg-background/90 px-6 py-4 text-sm backdrop-blur md:justify-center">
        {sections.map((s) => (
          <a key={s} href={`#${s.toLowerCase()}`} className="shrink-0 text-muted-foreground hover:text-foreground">
            {s}
          </a>
        ))}
      </nav>

      <main>
        <section id="story" className="mx-auto grid max-w-6xl scroll-mt-16 items-center gap-12 px-6 py-24 md:grid-cols-2">
          <div className="arch relative aspect-[4/5] overflow-hidden">
            <Image src="/images/venue.webp" alt="Jagmandir Palace on Lake Pichola at dusk" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col gap-5">
            <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">Our story</p>
            <h2 className="text-5xl leading-tight font-medium text-balance">From a monsoon in Mumbai to a February by the lake.</h2>
            <p className="leading-relaxed text-muted-foreground">
              We met at a friend’s terrace party during a downpour that cancelled every other plan in the city. Seven years, two
              cities and countless chai later, we’re bringing our families together in the city where Kabir’s grandparents
              married. We can’t wait to celebrate with you.
            </p>
            <p className="font-serif text-2xl italic">— {a} & {b}</p>
          </div>
        </section>

        <section id="events" className="scroll-mt-16 bg-foreground py-24 text-background">
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <p className="text-xs font-semibold tracking-[0.3em] text-gold uppercase">The celebrations</p>
              <h2 className="text-5xl font-medium">Five days of joy</h2>
              <p className="text-sm text-background/60">All times in India Standard Time</p>
            </div>
            <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {demoEvents.map((e) => {
                const d = new Date(e.date)
                return (
                  <li key={e.name} className="flex flex-col gap-4 rounded-2xl border border-background/15 p-6">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-serif text-4xl">{e.name}</h3>
                      <p className="text-sm text-gold">
                        {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }).format(d)}
                      </p>
                    </div>
                    <div className="hairline" />
                    <dl className="flex flex-col gap-2 text-sm text-background/80">
                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Time</dt>
                        <dd>
                          {new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', weekday: 'long', timeZone: 'Asia/Kolkata' }).format(d)} IST
                        </dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <dt><MapPin className="size-4 text-gold" aria-label="Venue" /></dt>
                        <dd>{e.venue}</dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <dt><Shirt className="size-4 text-gold" aria-label="Dress code" /></dt>
                        <dd>{e.dress}</dd>
                      </div>
                    </dl>
                    <div className="[&_span]:text-background/50">
                      <LocalTime iso={e.date} />
                    </div>
                    <a
                      href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${e.name} — ${a} & ${b}`)}&location=${encodeURIComponent(`${e.venue}, Udaipur`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-auto flex items-center gap-2 self-start text-sm text-gold underline-offset-4 hover:underline"
                    >
                      <CalendarPlus className="size-4" aria-hidden="true" /> Add to calendar
                    </a>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        <section id="travel" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-24">
          <div className="mb-12 flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">Travel & stay</p>
            <h2 className="text-5xl font-medium">Getting to Udaipur</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
              <Plane className="size-5 text-gold" aria-hidden="true" />
              <h3 className="text-2xl font-medium">By air</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Maharana Pratap Airport (UDR) has direct flights from Delhi, Mumbai and Bengaluru. International guests can connect via Delhi or Mumbai.
              </p>
            </div>
            {hotels.map((h) => (
              <div key={h.name} className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
                <Hotel className="size-5 text-gold" aria-hidden="true" />
                <h3 className="text-2xl font-medium">{h.name}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{h.note}</p>
              </div>
            ))}
          </div>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Jagmandir+Palace+Udaipur"
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-secondary p-6 hover:bg-secondary/70"
          >
            <span className="flex items-center gap-3">
              <MapPin className="size-5 text-primary" aria-hidden="true" />
              <span>
                <span className="block font-medium">Jagmandir Palace, Lake Pichola</span>
                <span className="text-sm text-muted-foreground">Boat transfers from Rameshwar Ghat</span>
              </span>
            </span>
            <span className="text-sm text-primary">Open in Maps</span>
          </a>
        </section>

        <section id="gallery" className="scroll-mt-16 pb-24" aria-labelledby="gallery-h">
          <h2 id="gallery-h" className="sr-only">Gallery</h2>
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-6 md:grid-cols-4">
            {['/images/couple.webp', '/images/venue.webp', '/images/hero.webp', '/images/tpl-marigold-mehndi.webp'].map((src, i) => (
              <div key={src} className={i === 0 ? 'relative col-span-2 row-span-2 aspect-square overflow-hidden rounded-2xl' : 'relative aspect-square overflow-hidden rounded-2xl'}>
                <Image src={src} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition-transform duration-700 hover:scale-105" />
              </div>
            ))}
          </div>
        </section>

        <section id="rsvp" className="scroll-mt-16 bg-secondary/60 py-24">
          <div className="mx-auto flex max-w-2xl flex-col gap-10 px-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">RSVP</p>
              <h2 className="text-5xl font-medium">Will you join us?</h2>
              <p className="text-muted-foreground">Kindly respond by 20 January 2027.</p>
            </div>
            <div className="rounded-3xl border bg-background p-6 shadow-soft md:p-8">
              <RsvpForm events={demoEvents.map((e) => e.name)} />
            </div>
          </div>
        </section>

        <section id="faqs" className="mx-auto max-w-3xl scroll-mt-16 px-6 py-24">
          <h2 className="mb-8 text-center text-5xl font-medium">Good to know</h2>
          <FaqList items={inviteFaqs} />
        </section>
      </main>

      <footer className="flex flex-col items-center gap-3 border-t py-10 text-sm text-muted-foreground">
        <p className="font-serif text-3xl text-foreground italic">{a} & {b}</p>
        <Link href="/" className="flex items-center gap-2 text-xs">
          <LogoMark className="h-5 w-4" /> Made with Nimantra
        </Link>
      </footer>
    </div>
  )
}
