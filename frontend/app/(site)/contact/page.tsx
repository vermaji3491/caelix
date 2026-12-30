import type { Metadata } from 'next'
import { Clock, Mail, MessageCircle } from 'lucide-react'
import { Container } from '@/components/shared/cta'
import { PageHeader } from '@/components/shared/page-header'
import { ContactForm } from '@/components/site/contact-form'

export const metadata: Metadata = { title: 'Contact', description: 'Get help with an order, a bespoke commission or our designer programme.' }

const channels = [
  { icon: Mail, title: 'Email', body: 'hello@nimantra.example' },
  { icon: MessageCircle, title: 'WhatsApp', body: 'Support chat planned for launch' },
  { icon: Clock, title: 'Hours', body: 'Mon–Sat, 10:00–19:00 IST' },
]

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="We’d love to hear about your celebration." />
      <Container className="grid gap-12 py-16 lg:grid-cols-[1fr_1.6fr]">
        <ul className="flex flex-col gap-6">
          {channels.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
        <ContactForm />
      </Container>
    </>
  )
}
