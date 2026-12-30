'use client'

import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { CtaButton } from '@/components/shared/cta'
import { Field, inputClass, textareaClass } from '@/components/shared/page-header'

export function ContactForm() {
  const [sent, setSent] = useState(false)
  if (sent)
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-10 text-center">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <p className="font-serif text-3xl">Thank you</p>
        <p className="text-muted-foreground">This is a prototype — your message was not sent.</p>
      </div>
    )
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
      }}
      className="flex flex-col gap-5 rounded-3xl border bg-card p-6 shadow-soft md:p-10"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Name" id="c-name">
          <input id="c-name" required autoComplete="name" className={inputClass} />
        </Field>
        <Field label="Email" id="c-email">
          <input id="c-email" type="email" required autoComplete="email" className={inputClass} />
        </Field>
      </div>
      <Field label="Topic" id="c-topic">
        <select id="c-topic" className={inputClass}>
          <option>Help with an order</option>
          <option>Bespoke enquiry</option>
          <option>Designer programme</option>
          <option>Partnerships & press</option>
        </select>
      </Field>
      <Field label="Message" id="c-msg">
        <textarea id="c-msg" required className={textareaClass} />
      </Field>
      <CtaButton type="submit" size="lg" className="self-start">
        Send message
      </CtaButton>
    </form>
  )
}
