import { PageTitle, Panel } from '@/components/app-shell/app-shell'
import { recentOrders } from '@/lib/data/admin'
import { formatDate, formatMoney } from '@/lib/format'

export const metadata = { title: 'Customers' }

export default function CustomersPage() {
  const customers = Array.from(new Map(recentOrders.map((o) => [o.email, o])).values())
  return (
    <>
      <PageTitle title="Customers" description="Sample customer records." />
      <Panel title={`${customers.length} customers`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="px-5 py-3 font-medium">Name</th>
                <th scope="col" className="px-5 py-3 font-medium">Email</th>
                <th scope="col" className="px-5 py-3 font-medium">Country</th>
                <th scope="col" className="px-5 py-3 font-medium">Last order</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {customers.map((c) => (
                <tr key={c.email} className="hover:bg-secondary/40">
                  <td className="px-5 py-3.5 font-medium">{c.customer}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{c.email}</td>
                  <td className="px-5 py-3.5">{c.country}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{formatDate(c.date)}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{formatMoney(c.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}
