import { Upload } from 'lucide-react'
import { PageTitle, Panel } from '@/components/app-shell/app-shell'
import { Field, inputClass, textareaClass } from '@/components/shared/page-header'

export const metadata = { title: 'Submit template' }

export default function SubmitTemplatePage() {
  return (
    <>
      <PageTitle title="Submit a template" description="Submission storage and review are unavailable in this prototype; this form will not be sent." />
      <form className="grid max-w-4xl gap-6">
        <Panel title="Basics">
          <div className="grid gap-5 p-5 md:grid-cols-2">
            <Field label="Template name" id="d-name"><input id="d-name" className={inputClass} placeholder="Lotus Pond Haldi" /></Field>
            <Field label="Format" id="d-format">
              <select id="d-format" className={inputClass}><option>Digital card</option><option>Animated invitation</option><option>Invitation website</option></select>
            </Field>
            <Field label="Occasion" id="d-occ">
              <select id="d-occ" className={inputClass}><option>Wedding</option><option>Mehndi</option><option>Sangeet</option><option>Engagement</option><option>Birthday</option><option>Housewarming</option><option>Corporate</option></select>
            </Field>
            <Field label="Tradition" id="d-cul">
              <select id="d-cul" className={inputClass}><option>North Indian</option><option>South Indian</option><option>Rajasthani</option><option>International</option><option>Universal</option></select>
            </Field>
            <Field label="Suggested price (INR)" id="d-price" hint="Final pricing set by the studio."><input id="d-price" type="number" min={0} className={inputClass} placeholder="1299" /></Field>
            <Field label="Languages" id="d-lang"><input id="d-lang" className={inputClass} placeholder="English, Bengali" /></Field>
          </div>
        </Panel>
        <Panel title="Artwork">
          <div className="flex flex-col gap-5 p-5">
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed px-6 py-12 text-center">
              <Upload className="size-6 text-gold" aria-hidden="true" />
              <p className="font-medium">Drop layered source files</p>
              <p className="text-sm text-muted-foreground">SVG, PDF or Lottie JSON · storage not connected in prototype</p>
            </div>
            <Field label="Design notes" id="d-notes"><textarea id="d-notes" className={textareaClass} placeholder="Motif references, typography, colour rationale" /></Field>
          </div>
        </Panel>
        <button type="button" disabled title="Template submission is unavailable in this prototype" className="h-11 self-start rounded-full bg-primary px-6 text-sm text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">Submit for review</button>
      </form>
    </>
  )
}
