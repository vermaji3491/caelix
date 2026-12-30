import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { CreditCard, Info, Landmark, Smartphone } from 'lucide-react'
import { Container, CtaLink } from '@/components/shared/cta'
import { Field, inputClass } from '@/components/shared/page-header'
import { getTemplate } from '@/lib/catalog'
import { DraftCheckoutNote } from '@/components/checkout/draft-note'
import { formatMoney, productLabel } from '@/lib/format'
import { parseInvitationProjectParam } from '@/lib/invitations/project'

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } }

const methods = [
  { icon: Smartphone, name: 'UPI', note: 'GPay, PhonePe, Paytm and more' },
  { icon: CreditCard, name: 'Credit / debit card', note: 'Visa, Mastercard, RuPay' },
  { icon: Landmark, name: 'Net banking', note: 'All major Indian banks' },
]

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ template?: string; project?: string; draft?: string }> }) {
  const params = await searchParams
  const slug = params.template ?? 'udaipur-palace'
  const template = (await getTemplate(slug)) ?? (await getTemplate('udaipur-palace'))!
  const project = parseInvitationProjectParam(params.project)
  const personalised = project?.templateId === template.id ? project : undefined
  const draftId = params.draft
  const gst = Math.round(template.price.amount - template.price.amount / 1.18)

  return (
    <Container className="grid gap-10 py-10 md:py-16 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-5xl font-medium">Checkout</h1>
          <p className="text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary underline-offset-4 hover:underline">Sign in</Link>
          </p>
        </div>

        <section aria-labelledby="contact-h" className="flex flex-col gap-5">
          <h2 id="contact-h" className="text-2xl font-medium">Your details</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Full name" id="co-name"><input id="co-name" autoComplete="name" className={inputClass} /></Field>
            <Field label="Email" id="co-email" hint="We’ll send your files and receipt here."><input id="co-email" type="email" autoComplete="email" className={inputClass} /></Field>
            <Field label="Phone" id="co-phone"><input id="co-phone" type="tel" autoComplete="tel" className={inputClass} placeholder="+91" /></Field>
            <Field label="Billing country" id="co-country">
              <select id="co-country" className={inputClass} defaultValue="IN">
                <option value="IN">India</option>
                <option value="AE">United Arab Emirates</option>
                <option value="GB">United Kingdom</option>
                <option value="US">United States</option>
                <option value="SG">Singapore</option>
              </select>
            </Field>
            <Field label="GSTIN (optional)" id="co-gst"><input id="co-gst" className={inputClass} placeholder="For business invoices" /></Field>
          </div>
        </section>

        <section aria-labelledby="pay-h" className="flex flex-col gap-5">
          <h2 id="pay-h" className="text-2xl font-medium">Payment method</h2>
          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">Payment method</legend>
            {methods.map(({ icon: Icon, name, note }, i) => (
              <label key={name} className="flex cursor-pointer items-center gap-4 rounded-2xl border bg-card p-4 has-checked:border-primary has-checked:ring-3 has-checked:ring-primary/10">
                <input type="radio" name="method" defaultChecked={i === 0} className="accent-[var(--primary)]" />
                <Icon className="size-5 text-gold" aria-hidden="true" />
                <span className="flex flex-col">
                  <span className="font-medium">{name}</span>
                  <span className="text-xs text-muted-foreground">{note}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="flex gap-3 rounded-2xl bg-secondary p-4 text-sm leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Payment processing is not connected in this prototype. No payment will be taken. International payment options are planned and not yet available.
          </p>
        </section>
      </div>

      <aside aria-label="Order summary" className="flex flex-col gap-6 self-start rounded-3xl border bg-card p-6 shadow-soft lg:sticky lg:top-28">
        <h2 className="text-2xl font-medium">Order summary</h2>
        <div className="flex gap-4">
          <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl">
            <Image src={template.image} alt="" fill sizes="80px" className="object-cover" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-serif text-xl">{template.name}</p>
            <p className="text-sm text-muted-foreground">{productLabel[template.product]}</p>
            {draftId ? (
              <DraftCheckoutNote draftId={draftId} templateSlug={template.slug} />
            ) : personalised ? (
              <>
                <p className="text-xs text-emerald-700">
                  Personalised preview included · {personalised.content.hosts.map((host) => Object.values(host.names)[0]).filter(Boolean).join(' & ') || 'your invitation'}
                </p>
                <Link
                  href={`/editor/${template.slug}?project=${params.project}`}
                  className="text-sm text-primary underline-offset-4 hover:underline"
                >
                  Edit design
                </Link>
              </>
            ) : (
              <Link href={`/editor/${template.slug}`} className="text-sm text-primary underline-offset-4 hover:underline">
                Edit design
              </Link>
            )}
          </div>
        </div>
        <dl className="flex flex-col gap-2 border-y py-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatMoney({ amount: template.price.amount - gst, currency: 'INR' })}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">GST (18%)</dt><dd>{formatMoney({ amount: gst, currency: 'INR' })}</dd></div>
        </dl>
        <div className="flex items-baseline justify-between">
          <span className="font-medium">Total</span>
          <span className="font-serif text-3xl">{formatMoney(template.price)}</span>
        </div>
        <button type="button" disabled className="h-12 rounded-full bg-primary text-sm font-medium text-primary-foreground opacity-50">
          Pay {formatMoney(template.price)} — not available in prototype
        </button>
        <CtaLink href="/dashboard" variant="outline">Continue to demo dashboard</CtaLink>
      </aside>
    </Container>
  )
}
