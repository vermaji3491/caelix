import { Container, SectionHeading } from '@/components/shared/cta'

export const steps = [
  {
    title: 'Choose a design',
    body: 'Filter by occasion, tradition, language and format. Preview every template with sample details before you decide.',
  },
  {
    title: 'Personalise it',
    body: 'Add names, ceremonies, venues, photos and music in a guided editor. No design skills needed — the layout adjusts itself.',
  },
  {
    title: 'Share with guests',
    body: 'Download for WhatsApp and email, post your film to Stories, or publish a website link that collects RSVPs per event.',
  },
]

export function Steps() {
  return (
    <section className="py-16 md:py-24" aria-labelledby="steps-heading">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          align="center"
          eyebrow="How it works"
          title={<span id="steps-heading">Ready to send the same evening.</span>}
        />
        <ol className="grid gap-10 md:grid-cols-3 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex flex-col items-center gap-4 text-center">
              <span className="flex size-14 items-center justify-center rounded-full border border-gold/60 font-serif text-2xl text-primary">
                {i + 1}
              </span>
              {i < steps.length - 1 && (
                <span className="hairline absolute top-7 left-[calc(50%+3.5rem)] hidden w-[calc(100%-7rem)] md:block" aria-hidden="true" />
              )}
              <h3 className="text-2xl font-medium">{s.title}</h3>
              <p className="max-w-xs leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
