import type { Metadata } from 'next'
import { Check, Minus } from 'lucide-react'
import { Container, CtaLink, SectionHeading } from '@/components/shared/cta'
import { FaqList, faqs } from '@/components/shared/faq-list'
import { PageHeader } from '@/components/shared/page-header'
import { getProducts } from '@/lib/catalog'
import { formatMoney } from '@/lib/format'

export const metadata: Metadata = { title: 'Pricing', description: 'Simple, one-time prices in INR for digital cards, animated invitations and invitation websites.' }

const matrix: [string, boolean, boolean, boolean][] = [
  ['Unlimited edits for 30 days', true, true, true],
  ['Bilingual text (supported templates)', true, true, true],
  ['WhatsApp-ready export', true, true, true],
  ['Licensed music', false, true, false],
  ['Vertical, square & landscape formats', false, true, false],
  ['Per-event RSVP & guest list', false, false, true],
  ['Custom link & password protection', false, false, true],
  ['Hosting for 12 months', false, false, true],
]

export default async function PricingPage() {
  const products = await getProducts()
  return (
    <>
      <PageHeader eyebrow="Pricing" title="One price per design. No subscriptions." description="Personalise and preview for free. Pay once when you’re ready to download or publish. Prices include GST." />
      <Container className="py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {products.map((p, i) => (
            <div key={p.type} className={i === 2 ? 'flex flex-col gap-6 rounded-3xl bg-foreground p-8 text-background shadow-lift' : 'flex flex-col gap-6 rounded-3xl border bg-card p-8'}>
              <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-medium">{p.name}</h2>
                <p className="text-sm opacity-70">{p.tagline}</p>
              </div>
              <p>
                <span className="text-sm opacity-70">From </span>
                <span className="font-serif text-5xl">{formatMoney(p.startingPrice)}</span>
              </p>
              <ul className="flex flex-col gap-2.5 text-sm">
                {p.includes.map((x) => (
                  <li key={x} className="flex gap-2">
                    <Check className="size-4 shrink-0 text-gold" aria-hidden="true" />
                    {x}
                  </li>
                ))}
              </ul>
              <CtaLink href={`/${p.slug}`} variant={i === 2 ? 'gold' : 'primary'} className="mt-auto">
                Browse {p.name.toLowerCase()}
              </CtaLink>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl border border-gold/50 p-8 md:flex-row md:items-center">
          <div>
            <p className="font-serif text-2xl">Bespoke design from ₹15,000</p>
            <p className="text-sm text-muted-foreground">A dedicated designer and original artwork across every format.</p>
          </div>
          <CtaLink href="/bespoke" variant="outline">Explore bespoke</CtaLink>
        </div>
      </Container>

      <Container className="py-8">
        <SectionHeading title="Compare formats" />
        <div className="mt-8 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th scope="col" className="p-4 font-medium">Feature</th>
                {products.map((p) => (
                  <th key={p.type} scope="col" className="p-4 text-center font-medium">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {matrix.map(([f, ...vals]) => (
                <tr key={f}>
                  <th scope="row" className="p-4 text-left font-normal">{f}</th>
                  {vals.map((v, i) => (
                    <td key={i} className="p-4 text-center">
                      {v ? <Check className="mx-auto size-4 text-primary" aria-label="Included" /> : <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="Not included" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>

      <Container className="py-16">
        <SectionHeading title="Pricing questions" />
        <div className="mt-8">
          <FaqList items={faqs.filter((f) => /currenc|change|bespoke/i.test(f.q))} />
        </div>
      </Container>
    </>
  )
}
