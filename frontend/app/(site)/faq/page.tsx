import type { Metadata } from 'next'
import { Container, CtaLink } from '@/components/shared/cta'
import { FaqList } from '@/components/shared/faq-list'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = { title: 'FAQs', description: 'Answers about sharing, editing, languages, international guests and payments.' }

export default function FaqPage() {
  return (
    <>
      <PageHeader eyebrow="FAQs" title="Questions, answered." />
      <Container className="grid gap-12 py-16 lg:grid-cols-[1fr_2fr]">
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground">Can’t find what you need?</p>
          <CtaLink href="/contact" variant="outline" className="self-start">Contact us</CtaLink>
        </div>
        <FaqList />
      </Container>
    </>
  )
}
