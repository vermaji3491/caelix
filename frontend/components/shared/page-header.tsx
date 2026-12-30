import { Container, Eyebrow } from './cta'

export function PageHeader({ eyebrow, title, description, children }: { eyebrow: string; title: React.ReactNode; description?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b">
      <Container className="flex flex-col gap-5 py-14 md:py-20">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="max-w-4xl text-5xl leading-[1.04] font-medium text-balance md:text-7xl">{title}</h1>
        {description && <p className="max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">{description}</p>}
        {children}
      </Container>
    </section>
  )
}

export function Field({
  label,
  id,
  hint,
  children,
}: {
  label: string
  id: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export const inputClass =
  'h-11 w-full rounded-xl border bg-card px-4 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/15 focus:outline-none'

export const textareaClass =
  'min-h-32 w-full rounded-xl border bg-card px-4 py-3 text-sm leading-relaxed placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/15 focus:outline-none'
