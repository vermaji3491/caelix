import Link from 'next/link'
import { RegionChart, RevenueChart } from '@/components/admin/charts'
import { OrdersTable } from '@/components/admin/orders-table'
import { PageTitle, Panel, StatCard, StatusBadge } from '@/components/app-shell/app-shell'
import { bespokeRequests, ordersByRegion, recentOrders, revenueByMonth } from '@/lib/data/admin'
import { formatMoney, formatNumber } from '@/lib/format'

export default function AdminOverview() {
  const dec = revenueByMonth.at(-1)!
  const nov = revenueByMonth.at(-2)!
  const total = (m: typeof dec) => m.cards + m.animated + m.websites + m.bespoke
  const growth = ((total(dec) - total(nov)) / total(nov)) * 100
  const totalOrders = ordersByRegion.reduce((s, r) => s + r.orders, 0)
  const intl = totalOrders - ordersByRegion[0].orders

  return (
    <>
      <PageTitle title="Business overview" description="December 2026 · figures are illustrative sample data" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue (Dec)" value={formatMoney({ amount: total(dec), currency: 'INR' }).replace(/\.00$/, '')} note={`${growth >= 0 ? '+' : ''}${growth.toFixed(1)}% vs Nov`} />
        <StatCard label="Orders (6 mo)" value={formatNumber(totalOrders)} note="All products" />
        <StatCard label="International share" value={`${Math.round((intl / totalOrders) * 100)}%`} note={`${formatNumber(intl)} orders outside India`} />
        <StatCard label="Open bespoke" value={String(bespokeRequests.filter((b) => b.stage !== 'Delivered').length)} note="1 unassigned" />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue by product">
          <div className="p-4">
            <RevenueChart data={revenueByMonth} />
          </div>
        </Panel>
        <Panel title="Orders by region">
          <div className="p-4">
            <RegionChart data={ordersByRegion} />
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="text-xs text-primary">View all</Link>}>
          <OrdersTable orders={recentOrders.slice(0, 6)} />
        </Panel>
        <Panel title="Bespoke pipeline" action={<Link href="/admin/bespoke" className="text-xs text-primary">Manage</Link>}>
          <ul className="divide-y">
            {bespokeRequests.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{b.client}</p>
                  <p className="text-xs text-muted-foreground">{b.id} · {b.events} events · {b.designer}</p>
                </div>
                <StatusBadge status={b.stage === 'Delivered' ? 'Delivered' : b.stage === 'Brief received' ? 'Needs review' : 'In production'} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}
