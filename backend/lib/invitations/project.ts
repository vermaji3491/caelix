import type { TemplateDefinition } from '@/lib/templates/model'
import type { InvitationContent, InvitationDesign, InvitationProject } from './model'
import { invitationProjectSchema } from './schemas.ts'

export function buildInvitationProject(
  template: TemplateDefinition,
  content: InvitationContent,
  design: InvitationDesign,
  id = `project-${crypto.randomUUID()}`,
): InvitationProject {
  return {
    id,
    templateId: template.id,
    templateVersion: template.version,
    content: structuredClone(content),
    design: structuredClone(design),
  }
}

export function validateInvitationProject(project: InvitationProject) {
  return invitationProjectSchema.safeParse(project)
}

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

function decodeBase64Url(value: string): string | undefined {
  try {
    const base64 = value.replaceAll('-', '+').replaceAll('_', '/')
    const binary = atob(base64)
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return undefined
  }
}

export function serializeInvitationProject(project: InvitationProject): string {
  return encodeBase64Url(JSON.stringify(project))
}

export function parseInvitationProjectParam(value: string | null | undefined): InvitationProject | undefined {
  if (!value) return undefined
  const json = decodeBase64Url(value)
  if (json === undefined) return undefined
  try {
    const parsed = invitationProjectSchema.safeParse(JSON.parse(json))
    return parsed.success ? parsed.data : undefined
  } catch {
    return undefined
  }
}
