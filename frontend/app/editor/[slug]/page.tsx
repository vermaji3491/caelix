import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Editor } from '@/components/editor/editor'
import { getTemplateDefinitions, getTemplateOffers } from '@/lib/catalog'
import { parseInvitationProjectParam } from '@/lib/invitations/project'

export const metadata: Metadata = { title: 'Editor', robots: { index: false } }

export default async function EditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ draft?: string; project?: string }>
}) {
  const { slug } = await params
  const { draft, project } = await searchParams
  const [templates, offers] = await Promise.all([getTemplateDefinitions(), getTemplateOffers()])
  const initialTemplate = templates.find((template) => template.slug === (slug === 'new' ? 'udaipur-palace' : slug))
  if (!initialTemplate) notFound()
  const importedProject = parseInvitationProjectParam(project)
  return (
    <Editor
      initialTemplateSlug={initialTemplate.slug}
      templates={templates}
      offers={offers}
      draftId={draft}
      importedProject={importedProject?.templateId === initialTemplate.id ? importedProject : undefined}
    />
  )
}
