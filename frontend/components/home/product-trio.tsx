import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Container, SectionHeading } from '@/components/shared/cta'
import { formatMoney } from '@/lib/format'
import type { Product } from '@/lib/types'

export function ProductTrio({ products }: { products: Product[] }) {
  return (
    <section className="py-16 md:py-24" aria-labelledby="products-heading">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Three ways to invite"
          title={<span id="products-heading">One celebration, every format your guests use.</span>}
          description="Start with a card for WhatsApp, add a film for Instagram Stories, and give guests a website for schedules and RSVPs — all from the same design."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {products.map((p) => (
            <Link
              key={p.type}
              href={`/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[5/4] overflow-hidden bg-secondary">
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col gap-4 p-6 md:p-7">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-3xl font-medium">{p.name}</h3>
                  <ArrowUpRight
                    className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <p className="leading-relaxed text-muted-foreground">{p.tagline}</p>
                <ul className="flex flex-col gap-2 text-sm">
                  {p.includes.slice(0, 3).map((i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="size-1 rounded-full bg-gold" aria-hidden="true" />
                      {i}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between border-t pt-4 text-sm">
                  <span className="text-muted-foreground">From</span>
                  <span className="font-medium">{formatMoney(p.startingPrice)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  )
}
