import { PageTitle, StatCard } from '@/components/app-shell/app-shell'
import { GuestTable } from '@/components/dashboard/guest-table'
import { demoEvents, demoGuests } from '@/lib/data/account'

export const metadata = { title: 'Guests & RSVPs' }

export default function GuestsPage() {
  const perEvent = demoEvents.map((e) => ({
    name: e.name,
    attending: demoGuests.filter((g) => g.status === 'Attending' && g.events.includes(e.name)).reduce((s, g) => s + g.partySize, 0),
  }))
  return (
    <>
      <PageTitle
        title="Guests & RSVPs"
        description="Ishita & Kabir — sample guest data. Guest creation and CSV import are unavailable in this prototype."
        action={
          <div className="flex gap-2">
            <button type="button" disabled title="CSV import is unavailable in this prototype" className="h-9 rounded-full border px-4 text-sm disabled:cursor-not-allowed disabled:opacity-50">Import CSV</button>
            <button type="button" disabled title="Guest creation is unavailable in this prototype" className="h-9 rounded-full bg-primary px-4 text-sm text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">Add guest</button>
          </div>
        }
      />
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        {perEvent.map((e) => (
          <StatCard key={e.name} label={e.name} value={String(e.attending)} note="attending (sample)" />
        ))}
      </div>
      <GuestTable guests={demoGuests} />
    </>
  )
}
