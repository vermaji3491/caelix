import type { CustomizationField, CustomizationItemField, TemplateDefinition } from '@/lib/templates/model'
import { invitationContentSchema } from './schemas.ts'
import type { InvitationContent, InvitationDesign, InvitationEvent, InvitationHost } from './model'

export interface EditorValidationIssue {
  fieldId: string
  message: string
}

function fieldExists(template: TemplateDefinition, binding: CustomizationField['binding']): boolean {
  return template.customization.fields.some((field) => field.binding === binding)
}

function lengthIssues(
  fieldId: string,
  label: string,
  value: string,
  constraints: CustomizationItemField['constraints'],
): EditorValidationIssue[] {
  if (!constraints) return []
  const issues: EditorValidationIssue[] = []
  if (constraints.minLength !== undefined && value.trim().length > 0 && value.trim().length < constraints.minLength) {
    issues.push({ fieldId, message: `${label} must be at least ${constraints.minLength} characters.` })
  }
  if (constraints.maxLength !== undefined && value.length > constraints.maxLength) {
    issues.push({ fieldId, message: `${label} must be ${constraints.maxLength} characters or fewer.` })
  }
  return issues
}

function itemText(values: Record<string, string> | undefined, locale: string): string {
  return values?.[locale] ?? ''
}

export function createDefaultInvitationDesign(
  template: TemplateDefinition,
  productOptions: InvitationDesign['productOptions'] = {},
): InvitationDesign {
  const palette = template.theme.palettes.find((option) => option.id === template.theme.defaultPaletteId)
  const fontPair = template.theme.fontPairs.find((option) => option.id === template.theme.defaultFontPairId)
  if (!palette || !fontPair) {
    throw new Error(`Template "${template.id}" has an invalid default theme selection.`)
  }

  const nextOptions = { ...productOptions }
  if (template.product === 'website' && nextOptions['website.sections'] === undefined) {
    nextOptions['website.sections'] = [...template.spec.sections]
  }
  if (template.product === 'animated' && nextOptions['animated.audio'] === undefined) {
    nextOptions['animated.audio'] = false
  }

  return {
    paletteId: palette.id,
    paletteColors: [...palette.colors],
    fontPairId: fontPair.id,
    headingFont: fontPair.headingFont,
    bodyFont: fontPair.bodyFont,
    productOptions: nextOptions,
  }
}

export function validateEditorForTemplate(
  template: TemplateDefinition,
  content: InvitationContent,
  design: InvitationDesign,
): EditorValidationIssue[] {
  const issues: EditorValidationIssue[] = []
  const parsedContent = invitationContentSchema.safeParse(content)

  if (!parsedContent.success) {
    for (const issue of parsedContent.error.issues) {
      const root = issue.path[0]
      const fieldId = root === 'hosts'
        ? 'hosts'
        : root === 'events'
          ? 'events'
          : root === 'photos'
            ? 'photos'
            : root === 'message'
              ? 'message'
              : 'locale'
      issues.push({ fieldId, message: issue.message })
    }
  }

  for (const field of template.customization.fields) {
    switch (field.binding) {
      case 'hosts':
        issues.push(...validateHosts(field, content))
        break
      case 'events':
        issues.push(...validateEvents(field, content))
        break
      case 'locale':
        if (field.options && !field.options.includes(content.defaultLocale)) {
          issues.push({ fieldId: field.id, message: 'Choose a language supported by this template preview.' })
        }
        break
      case 'theme.palette':
        if (!template.theme.palettes.some((palette) => palette.id === design.paletteId) || (field.options && !field.options.includes(design.paletteId))) {
          issues.push({ fieldId: field.id, message: 'Choose a colour palette supported by this template.' })
        }
        break
      case 'theme.fontPair':
        if (!template.theme.fontPairs.some((fontPair) => fontPair.id === design.fontPairId) || (field.options && !field.options.includes(design.fontPairId))) {
          issues.push({ fieldId: field.id, message: 'Choose typography supported by this template.' })
        }
        break
      case 'message': {
        const message = content.message[content.defaultLocale] ?? ''
        if (field.required && !message.trim()) {
          issues.push({ fieldId: field.id, message: 'Enter an invitation message.' })
        }
        issues.push(...lengthIssues(field.id, 'Invitation message', message, field.constraints))
        break
      }
      case 'photos':
      case 'website.sections':
      case 'animated.audio':
        break
    }
  }

  return issues
}

function validateHosts(field: CustomizationField, content: InvitationContent): EditorValidationIssue[] {
  const issues: EditorValidationIssue[] = []
  const minimum = field.required ? field.constraints?.minItems ?? 1 : 0
  if (content.hosts.length < minimum) {
    issues.push({ fieldId: field.id, message: `Add at least ${minimum} host${minimum === 1 ? '' : 's'}.` })
  }
  content.hosts.forEach((host, index) => issues.push(...validateHostItem(field, host, index, content.defaultLocale)))
  return issues
}

function validateHostItem(
  field: CustomizationField,
  host: InvitationHost,
  index: number,
  locale: string,
): EditorValidationIssue[] {
  const issues: EditorValidationIssue[] = []
  for (const itemField of field.itemFields ?? []) {
    if (itemField.binding === 'host.name') {
      const value = itemText(host.names, locale)
      if (itemField.required && !value.trim()) {
        issues.push({ fieldId: field.id, message: `Enter a name for host ${index + 1} in the selected language.` })
      }
      issues.push(...lengthIssues(field.id, `Host ${index + 1} name`, value, itemField.constraints))
    }
    if (itemField.binding === 'host.relationship') {
      const value = itemText(host.relationship, locale)
      if (itemField.required && !value.trim()) {
        issues.push({ fieldId: field.id, message: `Enter a relationship for host ${index + 1}.` })
      }
      issues.push(...lengthIssues(field.id, `Host ${index + 1} relationship`, value, itemField.constraints))
    }
  }
  return issues
}

function validateEvents(field: CustomizationField, content: InvitationContent): EditorValidationIssue[] {
  const issues: EditorValidationIssue[] = []
  const minimum = field.required ? field.constraints?.minItems ?? 1 : 0
  if (content.events.length < minimum) {
    issues.push({ fieldId: field.id, message: `Add at least ${minimum} event${minimum === 1 ? '' : 's'}.` })
  }
  content.events.forEach((event, index) => issues.push(...validateEventItem(field, event, index, content.defaultLocale)))
  return issues
}

function validateEventItem(
  field: CustomizationField,
  event: InvitationEvent,
  index: number,
  locale: string,
): EditorValidationIssue[] {
  const issues: EditorValidationIssue[] = []
  for (const itemField of field.itemFields ?? []) {
    if (itemField.binding === 'event.title') {
      const value = itemText(event.title, locale)
      if (itemField.required && !value.trim()) {
        issues.push({ fieldId: field.id, message: `Enter a title for event ${index + 1} in the selected language.` })
      }
      issues.push(...lengthIssues(field.id, `Event ${index + 1} title`, value, itemField.constraints))
    }
    if (itemField.binding === 'event.description') {
      const value = itemText(event.description, locale)
      if (itemField.required && !value.trim()) {
        issues.push({ fieldId: field.id, message: `Enter a description for event ${index + 1}.` })
      }
      issues.push(...lengthIssues(field.id, `Event ${index + 1} description`, value, itemField.constraints))
    }
    if (itemField.binding === 'event.venue.name') {
      const value = itemText(event.venue?.name, locale)
      if (itemField.required && !value.trim()) {
        issues.push({ fieldId: field.id, message: `Enter a venue name for event ${index + 1}.` })
      }
      issues.push(...lengthIssues(field.id, `Event ${index + 1} venue`, value, itemField.constraints))
    }
    if (itemField.binding === 'event.venue.address') {
      const value = itemText(event.venue?.address, locale)
      if (itemField.required && !value.trim()) {
        issues.push({ fieldId: field.id, message: `Enter a venue address for event ${index + 1}.` })
      }
      issues.push(...lengthIssues(field.id, `Event ${index + 1} address`, value, itemField.constraints))
    }
    if (itemField.binding === 'event.timeZone' && itemField.options && !itemField.options.includes(event.timeZone)) {
      issues.push({ fieldId: field.id, message: `Choose a time zone supported by this template for event ${index + 1}.` })
    }
  }
  return issues
}

export function getTemplateCompatibilityWarnings(
  template: TemplateDefinition,
  content: InvitationContent,
  design: InvitationDesign,
): string[] {
  const warnings: string[] = []

  if (content.photos.length > 0 && !fieldExists(template, 'photos')) {
    warnings.push('Photos are retained in the invitation but are not displayed by this template.')
  }
  for (const field of template.customization.fields) {
    if (field.binding === 'hosts' && field.constraints?.maxItems !== undefined && content.hosts.length > field.constraints.maxItems) {
      warnings.push(`This template displays ${field.constraints.maxItems} hosts. Additional hosts stay in the invitation.`)
    }
    if (field.binding === 'events' && field.constraints?.maxItems !== undefined && content.events.length > field.constraints.maxItems) {
      warnings.push(`This template displays ${field.constraints.maxItems} events. Additional events stay in the invitation.`)
    }
  }

  const localizedRecords = [
    ...content.hosts.flatMap((host) => [host.names, host.relationship ?? {}, host.displayRole ?? {}]),
    ...content.events.flatMap((event) => [
      event.title,
      event.description ?? {},
      event.venue?.name ?? {},
      event.venue?.address ?? {},
    ]),
    content.message,
    ...content.photos.map((photo) => photo.alt),
  ]
  const storedLocales = new Set(localizedRecords.flatMap((record) => Object.keys(record)))
  const previewLocales = new Set(template.locales.filter((locale) => locale.previewAvailable).map((locale) => locale.code))
  const hiddenLocales = [...storedLocales].filter((locale) => !previewLocales.has(locale))
  if (hiddenLocales.length) {
    warnings.push(`Translations in ${hiddenLocales.join(', ')} are preserved but are not previewed by this template.`)
  }
  if (!previewLocales.has(content.defaultLocale)) {
    warnings.push('The current language is not previewed by this template. Choose a supported preview language to validate it.')
  }

  const hasPalette = template.theme.palettes.some((palette) => palette.id === design.paletteId)
  const hasFont = template.theme.fontPairs.some((fontPair) => fontPair.id === design.fontPairId)
  if (!hasPalette || !hasFont) {
    warnings.push('Your current theme is preserved but is not available on this template. Apply this template’s default theme only if you choose to.')
  }

  const hiddenOptions = Object.keys(design.productOptions).filter((key) => {
    const supported = template.customization.fields.some((field) => field.binding === key)
      || (key === 'preview.coverPhotoId' && fieldExists(template, 'photos'))
    return !supported && Boolean(design.productOptions[key])
  })
  if (hiddenOptions.length) {
    warnings.push('Product-specific selections are preserved but not shown by this template.')
  }
  const selectedSections = design.productOptions['website.sections']
  if (Array.isArray(selectedSections) && template.product === 'website') {
    const hiddenSections = selectedSections.filter((section) => !template.spec.sections.includes(section))
    if (hiddenSections.length) {
      warnings.push(`Website sections ${hiddenSections.join(', ')} are preserved but are not available in this template.`)
    }
  }
  if (design.productOptions['animated.audio'] && (template.product !== 'animated' || !template.spec.hasMusic)) {
    warnings.push('The audio selection is preserved but this template does not support audio preview.')
  }

  return warnings
}
