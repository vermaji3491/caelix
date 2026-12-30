import { PageTitle, Panel } from '@/components/app-shell/app-shell'
import { Field, inputClass } from '@/components/shared/page-header'
import { demoUser } from '@/lib/data/account'

export const metadata = { title: 'Settings' }

export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Settings" description="Sample profile only. Changes cannot be saved in this prototype." />
      <div className="grid max-w-4xl gap-6">
        <Panel title="Profile">
          <div className="grid gap-5 p-5 md:grid-cols-2">
            <Field label="Name" id="s-name"><input id="s-name" defaultValue={demoUser.name} className={inputClass} /></Field>
            <Field label="Email" id="s-email"><input id="s-email" type="email" defaultValue={demoUser.email} className={inputClass} /></Field>
          </div>
        </Panel>
        <Panel title="Region & language">
          <div className="grid gap-5 p-5 md:grid-cols-3">
            <Field label="Country" id="s-country">
              <select id="s-country" className={inputClass} defaultValue="IN">
                <option value="IN">India</option><option value="AE">UAE</option><option value="GB">United Kingdom</option><option value="US">United States</option>
              </select>
            </Field>
            <Field label="Language" id="s-lang" hint="More languages coming soon.">
              <select id="s-lang" className={inputClass}><option>English</option></select>
            </Field>
            <Field label="Currency" id="s-cur" hint="Charged in INR.">
              <select id="s-cur" className={inputClass} disabled><option>₹ INR</option></select>
            </Field>
            <Field label="Time zone" id="s-tz">
              <select id="s-tz" className={inputClass} defaultValue="Asia/Kolkata">
                <option value="Asia/Kolkata">India (IST, UTC+5:30)</option><option value="Asia/Dubai">Dubai (UTC+4)</option><option value="Europe/London">London (UTC+0)</option><option value="America/New_York">New York (UTC−5)</option>
              </select>
            </Field>
          </div>
        </Panel>
        <Panel title="Notifications">
          <div className="flex flex-col gap-3 p-5 text-sm">
            {['Email me when a guest RSVPs', 'Weekly RSVP summary', 'Product news and new collections'].map((l, i) => (
              <label key={l} className="flex items-center gap-3">
                <input type="checkbox" defaultChecked={i < 2} className="size-4 accent-[var(--primary)]" /> {l}
              </label>
            ))}
          </div>
        </Panel>
        <button type="button" disabled title="Saving settings is unavailable in this prototype" className="h-11 self-start rounded-full bg-primary px-6 text-sm text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">Save changes</button>
      </div>
    </>
  )
}
