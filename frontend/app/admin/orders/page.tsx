import { OrdersTable } from '@/components/admin/orders-table'
import { PageTitle, Panel } from '@/components/app-shell/app-shell'
import { recentOrders } from '@/lib/data/admin'

export const metadata = { title: 'Orders' }

export default function AdminOrdersPage() {
  return (
    <>
      <PageTitle
        title="Orders"
        description="Payments are not connected; statuses are sample data and export/filtering are unavailable in this prototype."
        action={<button type="button" disabled title="CSV export is unavailable in this prototype" className="h-9 rounded-full border px-4 text-sm disabled:cursor-not-allowed disabled:opacity-50">Export CSV</button>}
      />
      <Panel
        title={`${recentOrders.length} orders`}
        action={
          <select disabled aria-label="Filter by status (unavailable in this prototype)" className="h-8 rounded-full border bg-background px-3 text-xs disabled:opacity-50">
            <option>All statuses</option>
            <option>Paid</option>
            <option>Pending</option>
            <option>In production</option>
            <option>Refunded</option>
          </select>
        }
      >
        <OrdersTable orders={recentOrders} />
      </Panel>
    </>
  )
}
