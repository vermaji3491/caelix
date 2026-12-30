import { StatusBadge } from '@/components/app-shell/app-shell'
import { formatDate, formatMoney, productLabel } from '@/lib/format'
import type { Order } from '@/lib/types'

export function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="text-left text-xs text-muted-foreground">
          <tr className="border-b">
            <th scope="col" className="px-5 py-3 font-medium">Order</th>
            <th scope="col" className="px-5 py-3 font-medium">Customer</th>
            <th scope="col" className="px-5 py-3 font-medium">Item</th>
            <th scope="col" className="px-5 py-3 font-medium">Country</th>
            <th scope="col" className="px-5 py-3 font-medium">Date</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Amount</th>
            <th scope="col" className="px-5 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-secondary/40">
              <td className="px-5 py-3.5 font-medium tabular-nums">{o.id}</td>
              <td className="px-5 py-3.5">
                <p>{o.customer}</p>
                <p className="text-xs text-muted-foreground">{o.email}</p>
              </td>
              <td className="px-5 py-3.5">
                <p>{o.item}</p>
                <p className="text-xs text-muted-foreground">{o.product === 'bespoke' ? 'Bespoke' : productLabel[o.product]}</p>
              </td>
              <td className="px-5 py-3.5 text-muted-foreground">{o.country}</td>
              <td className="px-5 py-3.5 text-muted-foreground">{formatDate(o.date)}</td>
              <td className="px-5 py-3.5 text-right tabular-nums">{formatMoney(o.amount)}</td>
              <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
