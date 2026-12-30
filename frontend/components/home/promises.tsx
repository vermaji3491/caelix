import { Clock, Globe2, Languages, ShieldCheck } from 'lucide-react'
import { Container } from '@/components/shared/cta'

const promises = [
  { icon: Languages, title: 'Bilingual by design', body: 'English with Hindi, Tamil, Telugu and more on supported templates.' },
  { icon: Globe2, title: 'Built for guests abroad', body: 'Time-zone aware schedules and links that open anywhere.' },
  { icon: Clock, title: 'Edit until the big day', body: 'Change details for 30 days after purchase without paying again.' },
  { icon: ShieldCheck, title: 'Clear, final pricing', body: 'Prices in INR with GST included. No hidden fees at checkout.' },
]

export function Promises() {
  return (
    <section aria-label="Our commitments" className="border-y bg-card">
      <Container className="grid grid-cols-1 gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {promises.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex gap-4">
            <Icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <p className="font-medium">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  )
}
