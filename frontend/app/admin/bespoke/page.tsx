import { PageTitle } from '@/components/app-shell/app-shell'
import { bespokeRequests } from '@/lib/data/admin'
import { formatDate, formatMoney } from '@/lib/format'

export const metadata = { title: 'Bespoke pipeline' }

const stages = ['Brief received', 'Design round 2', 'Final approval', 'Delivered']

export default function BespokePipelinePage() {
  return (
    <>
      <PageTitle title="Bespoke pipeline" description="Commissions by stage. Drag-and-drop planned with database integration." />
      <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">
        {stages.map((s) => {
          const items = bespokeRequests.filter((b) => b.stage === s)
          return (
            <section key={s} aria-label={s} className="flex w-72 shrink-0 flex-col gap-3 rounded-2xl bg-secondary/70 p-3 md:w-auto">
              <h2 className="flex items-center justify-between px-2 pt-1 font-sans text-sm font-semibold">
                {s}
                <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">{items.length}</span>
              </h2>
              {items.map((b) => (
                <article key={b.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-soft">
                  <p className="text-xs text-muted-foreground">{b.id}</p>
                  <p className="font-serif text-xl leading-tight">{b.client}</p>
                  <p className="text-sm text-muted-foreground">{b.events} events · {formatMoney({ amount: b.budget, currency: 'INR' })}</p>
                  <div className="mt-1 flex items-center justify-between border-t pt-3 text-xs">
                    <span className={b.designer === 'Unassigned' ? 'text-destructive' : ''}>{b.designer}</span>
                    <span className="text-muted-foreground">Due {formatDate(b.due, 'en-IN', { day: 'numeric', month: 'short' })}</span>
                  </div>
                </article>
              ))}
            </section>
          )
        })}
      </div>
    </>
  )
}
