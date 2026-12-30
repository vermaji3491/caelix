import Link from 'next/link'
import { PageTitle, Panel, StatCard, StatusBadge } from '@/components/app-shell/app-shell'
import { bespokeRequests, designerSubmissions } from '@/lib/data/admin'
import { getTemplates } from '@/lib/catalog'
import { formatDate, productLabel } from '@/lib/format'

export default async function DesignerHome() {
  const live = (await getTemplates()).filter((t) => t.designer === 'Ananya Das')
  return (
    <>
      <PageTitle
        title="Good morning, Ananya"
        description="Sample designer data only. Claiming briefs is unavailable in this prototype."
        action={<Link href="/designer/submit" className="flex h-9 items-center rounded-full bg-primary px-4 text-sm text-primary-foreground">Submit new template</Link>}
      />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Live templates" value={String(live.length)} />
        <StatCard label="In review" value={String(designerSubmissions.filter((s) => s.status === 'Needs review').length)} />
        <StatCard label="Changes requested" value={String(designerSubmissions.filter((s) => s.status === 'Changes requested').length)} />
        <StatCard label="Bespoke assigned" value="0" note="Open to new commissions" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Submissions">
          <ul className="divide-y">
            {designerSubmissions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.id} · {productLabel[s.product]} · {formatDate(s.submitted)}</p>
                </div>
                <StatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Open bespoke briefs">
          <ul className="divide-y">
            {bespokeRequests.filter((b) => b.designer === 'Unassigned').map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-medium">{b.client}</p>
                  <p className="text-xs text-muted-foreground">{b.events} events · due {formatDate(b.due)}</p>
                </div>
                <button type="button" disabled title="Claiming briefs is unavailable in this prototype" className="h-8 rounded-full border px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50">Request to take</button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Your live templates" className="xl:col-span-2">
          <ul className="divide-y">
            {live.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{productLabel[t.product]} · {t.occasion}</p>
                </div>
                <Link href={`/templates/${t.slug}`} className="text-sm text-primary underline-offset-4 hover:underline">View</Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}
