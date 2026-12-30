import { Plus } from 'lucide-react'

export const faqs = [
  {
    q: 'How do I send a digital card to guests?',
    a: 'After checkout you download a WhatsApp-optimised image and a high-resolution PDF. Share them directly in chats, broadcast lists or email.',
  },
  {
    q: 'Can I change details after I’ve shared the invitation?',
    a: 'Yes. Edits are included for 30 days after purchase. Invitation websites update instantly for everyone holding the link.',
  },
  {
    q: 'Do you support regional languages?',
    a: 'Many templates include text layers for Hindi, Tamil, Telugu, Gujarati, Marathi or Bengali. Each template lists the languages it supports.',
  },
  {
    q: 'My guests live abroad. Will this work for them?',
    a: 'Invitation websites show event times in each guest’s local time zone, and all files open on any modern phone or computer.',
  },
  {
    q: 'Which currencies and payment methods do you accept?',
    a: 'Prices are currently charged in INR. Indian payment methods such as UPI and cards are planned at launch; international payment options will follow.',
  },
  {
    q: 'What is included in a bespoke commission?',
    a: 'A dedicated designer, a mood board, original illustration and up to three revision rounds across the formats you choose.',
  },
]

export function FaqList({ items = faqs }: { items?: typeof faqs }) {
  return (
    <div className="divide-y border-y">
      {items.map((f) => (
        <details key={f.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left font-serif text-xl [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  )
}
