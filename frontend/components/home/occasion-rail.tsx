import Image from 'next/image'
import Link from 'next/link'
import { Container, SectionHeading } from '@/components/shared/cta'

const occasions = [
  { name: 'Wedding', note: 'Multi-day suites', image: '/images/tpl-royal-mughal.webp', q: 'Wedding' },
  { name: 'Mehndi & Haldi', note: 'Festive & colourful', image: '/images/tpl-marigold-mehndi.webp', q: 'Mehndi' },
  { name: 'Engagement', note: 'Ring ceremony, roka', image: '/images/tpl-art-deco.webp', q: 'Engagement' },
  { name: 'South Indian Wedding', note: 'Muhurtham-ready', image: '/images/tpl-south-temple.webp', q: 'Wedding&culture=South%20Indian' },
  { name: 'Griha Pravesh', note: 'Housewarming', image: '/images/tpl-griha-pravesh.webp', q: 'Housewarming' },
  { name: 'Birthday', note: 'First birthdays & more', image: '/images/tpl-birthday.webp', q: 'Birthday' },
  { name: 'Corporate', note: 'Galas & launches', image: '/images/tpl-gala.webp', q: 'Corporate' },
]

export function OccasionRail() {
  return (
    <section className="bg-secondary/60 py-16 md:py-24" aria-labelledby="occasion-heading">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Shop by occasion"
          title={<span id="occasion-heading">From roka to reception.</span>}
          action={
            <Link href="/templates" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              View all templates
            </Link>
          }
        />
      </Container>
      <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {occasions.map((o) => (
          <Link
            key={o.name}
            href={`/templates?occasion=${o.q}`}
            className="group flex w-56 shrink-0 snap-start flex-col gap-3 md:w-64"
          >
            <div className="arch relative aspect-[3/4] overflow-hidden bg-card ring-1 ring-border">
              <Image
                src={o.image}
                alt=""
                fill
                sizes="256px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="text-center">
              <p className="font-serif text-xl">{o.name}</p>
              <p className="text-sm text-muted-foreground">{o.note}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
