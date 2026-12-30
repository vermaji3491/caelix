import type { Metadata } from 'next'
import Image from 'next/image'
import { Steps } from '@/components/home/steps'
import { Container, CtaLink } from '@/components/shared/cta'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = { title: 'How it works', description: 'Choose a design, personalise it in minutes and share it with guests anywhere.' }

const details = [
  {
    image: '/images/tpl-royal-mughal.webp',
    title: 'Every template, previewed honestly',
    body: 'See each design with sample names and dates, flip between languages and pages, and switch film formats before you commit.',
  },
  {
    image: '/images/bespoke.webp',
    title: 'A guided editor, not a blank canvas',
    body: 'Fill in the details that matter — families, ceremonies, venues, photos and music. Layout, spacing and typography stay beautiful automatically.',
  },
  {
    image: '/images/couple.webp',
    title: 'Share once, update anytime',
    body: 'Post films to Stories, send cards on WhatsApp, and keep your website up to date — guests always see the latest details.',
  },
]

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader eyebrow="How it works" title="From template to guests’ phones in an evening." />
      <Steps />
      <Container className="flex flex-col gap-20 py-12">
        {details.map((d, i) => (
          <div key={d.title} className="grid items-center gap-10 md:grid-cols-2">
            <div className={i % 2 ? 'arch relative aspect-[4/5] overflow-hidden md:order-2' : 'arch relative aspect-[4/5] overflow-hidden'}>
              <Image src={d.image} alt="" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-4">
              <h2 className="text-4xl font-medium text-balance md:text-5xl">{d.title}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">{d.body}</p>
            </div>
          </div>
        ))}
        <div className="flex flex-col items-center gap-5 text-center">
          <h2 className="text-4xl font-medium">Ready when you are.</h2>
          <CtaLink href="/templates" size="lg">Browse templates</CtaLink>
        </div>
      </Container>
    </>
  )
}
