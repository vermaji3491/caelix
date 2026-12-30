import { PageTitle } from '@/components/app-shell/app-shell'
import { InvitationCard } from '@/components/dashboard/invitation-card'
import { LocalDrafts } from '@/components/dashboard/local-drafts'
import { CtaLink } from '@/components/shared/cta'
import { getTemplate } from '@/lib/catalog'
import { demoInvitations } from '@/lib/data/account'

export const metadata = { title: 'My invitations' }

export default async function InvitationsPage() {
  const templates = await Promise.all(demoInvitations.map((i) => getTemplate(i.templateSlug)))
  return (
    <>
      <PageTitle title="My invitations" description="Drafts, published invitations and websites." action={<CtaLink href="/templates" size="sm">Start a new one</CtaLink>} />
      <div className="flex flex-col gap-12">
        <LocalDrafts />
        <section aria-labelledby="demo-invitations-h" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="demo-invitations-h" className="text-2xl font-medium">Sample account data</h2>
            <p className="text-sm text-muted-foreground">Illustrative invitations shown for the prototype — they are not connected to a real account.</p>
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            {demoInvitations.map((inv, i) => (
              <InvitationCard key={inv.id} inv={inv} template={templates[i]} />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
