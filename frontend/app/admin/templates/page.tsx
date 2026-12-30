import Image from 'next/image'
import Link from 'next/link'
import { PageTitle, Panel, StatusBadge } from '@/components/app-shell/app-shell'
import { getTemplates } from '@/lib/catalog'
import { formatMoney, productLabel } from '@/lib/format'

export const metadata = { title: 'Catalogue' }

export default async function AdminTemplatesPage() {
  const templates = await getTemplates()
  return (
    <>
      <PageTitle
        title="Catalogue"
        description="Sample catalogue data. Template creation and publishing are unavailable in this prototype."
        action={<button type="button" disabled title="Template creation is unavailable in this prototype" className="h-9 rounded-full bg-primary px-4 text-sm text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">Add template</button>}
      />
      <Panel title={`${templates.length} templates`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="px-5 py-3 font-medium">Template</th>
                <th scope="col" className="px-5 py-3 font-medium">Format</th>
                <th scope="col" className="px-5 py-3 font-medium">Occasion · Tradition</th>
                <th scope="col" className="px-5 py-3 font-medium">Designer</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Price</th>
                <th scope="col" className="px-5 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {templates.map((t) => (
                <tr key={t.id} className="hover:bg-secondary/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg">
                        <Image src={t.image} alt="" fill sizes="44px" className="object-cover" />
                      </div>
                      <div>
                        <p className="font-medium">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">{productLabel[t.product]}</td>
                  <td className="px-5 py-3 text-muted-foreground">{t.occasion} · {t.culture}</td>
                  <td className="px-5 py-3">{t.designer}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{formatMoney(t.price)}</td>
                  <td className="px-5 py-3"><StatusBadge status="Live" /></td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/templates/${t.slug}`} className="text-primary underline-offset-4 hover:underline">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}
