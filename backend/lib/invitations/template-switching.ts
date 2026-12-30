import type { TemplateDefinition } from '@/lib/templates/model'
import type { InvitationContent, InvitationDesign } from './model'
import { getTemplateCompatibilityWarnings } from './editor-validation.ts'

export function preserveInvitationOnTemplateSwitch(
  template: TemplateDefinition,
  content: InvitationContent,
  design: InvitationDesign,
): { content: InvitationContent; design: InvitationDesign; warnings: string[] } {
  return {
    content: structuredClone(content),
    design: structuredClone(design),
    warnings: getTemplateCompatibilityWarnings(template, content, design),
  }
}
