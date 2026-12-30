import { PageTitle, StatusBadge } from '@/components/app-shell/app-shell'
import { formatDate, formatMoney } from '@/lib/format'

export const metadata = { title: 'Orders' }

const orders = [
  { id: 'NM-20491', item: 'Udaipur Palace — Invitation website', date: '2026-12-28', amount: 3999, status: 'Paid' },
  { id: 'NM-20312', item: 'Genda Phool Mehndi — Animated invitation', date: '2026-12-20', amount: 1499, status: 'Paid' },
]

export default function OrdersPage() {
  return (
    <>
      <PageTitle title="Orders" description="Sample orders only. Invoices are unavailable in this prototype." />
      <div className="overflow-x-auto rounded-2xl border bg-card shadow-soft">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="px-5 py-3 font-medium">Order</th>
              <th scope="col" className="px-5 py-3 font-medium">Item</th>
              <th scope="col" className="px-5 py-3 font-medium">Date</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Amount</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3"><span className="sr-only">Invoice</span></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-5 py-4 font-medium tabular-nums">{o.id}</td>
                <td className="px-5 py-4">{o.item}</td>
                <td className="px-5 py-4 text-muted-foreground">{formatDate(o.date)}</td>
                <td className="px-5 py-4 text-right tabular-nums">{formatMoney({ amount: o.amount, currency: 'INR' })}</td>
                <td className="px-5 py-4"><StatusBadge status={o.status} /></td>
                <td className="px-5 py-4 text-right"><button type="button" disabled aria-label={`Invoice for order ${o.id} (unavailable in this prototype)`} className="text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50">Invoice</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
