import Image from 'next/image'
import { CalendarDays, Check, MapPin, Users } from 'lucide-react'
import { Container, CtaLink, Eyebrow } from '@/components/shared/cta'

const features = [
  { icon: CalendarDays, title: 'Every ceremony, one link', body: 'Haldi to reception, each with its own time, venue and dress code.' },
  { icon: Users, title: 'RSVPs per event', body: 'Guests confirm party size and events; you see live counts in your dashboard.' },
  { icon: MapPin, title: 'Travel made easy', body: 'Maps, hotel blocks and local time zones for guests flying in.' },
]

export function WebsiteShowcase() {
  return (
    <section className="bg-foreground py-16 text-background md:py-24" aria-labelledby="website-heading">
      <Container className="grid items-center gap-14 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Eyebrow className="text-gold">Interactive invitation websites</Eyebrow>
          <h2 id="website-heading" className="text-4xl leading-tight font-medium text-balance md:text-5xl">
            A private home for your wedding — and every guest attending it.
          </h2>
          <p className="leading-relaxed text-background/70">
            Share one elegant link. Guests see the schedule in their own time zone, find their way to the venue, and RSVP for the
            events they’re invited to.
          </p>
          <ul className="mt-2 flex flex-col gap-6">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm leading-relaxed text-background/60">{body}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <CtaLink href="/i/ishita-kabir" variant="gold" size="lg">
              See a live sample
            </CtaLink>
            <CtaLink href="/invitation-websites" variant="ghost" size="lg" className="text-background hover:bg-background/10">
              Website templates
            </CtaLink>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-md items-end justify-center gap-4">
          <div className="relative w-[62%] overflow-hidden rounded-[2.2rem] border-[6px] border-background/10 bg-background text-foreground shadow-2xl">
            <div className="relative aspect-[9/12]">
              <Image src="/images/couple.webp" alt="Sample invitation website cover featuring a couple in a palace courtyard" fill sizes="280px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 p-5 text-center text-background">
                <p className="text-[10px] uppercase tracking-[0.3em]">Udaipur · 14.02.27</p>
                <p className="font-serif text-3xl leading-none">Ishita & Kabir</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Your RSVP</p>
              {['Sangeet', 'Wedding', 'Reception'].map((e, i) => (
                <div key={e} className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs">
                  {e}
                  <span className={i < 2 ? 'flex items-center gap-1 text-primary' : 'text-muted-foreground'}>
                    {i < 2 ? (
                      <>
                        <Check className="size-3" aria-hidden="true" /> Attending
                      </>
                    ) : (
                      'Respond'
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="mb-10 w-[38%] rounded-2xl border border-background/10 bg-background/5 p-4 backdrop-blur">
            <p className="text-[10px] uppercase tracking-[0.2em] text-background/60">Wedding</p>
            <p className="font-serif text-2xl text-gold">18:00</p>
            <p className="text-xs text-background/70">Lakeside Terrace</p>
            <div className="hairline my-3" />
            <p className="text-[10px] text-background/60">Your time (GMT)</p>
            <p className="text-sm">12:30</p>
          </div>
        </div>
      </Container>
    </section>
  )
}
