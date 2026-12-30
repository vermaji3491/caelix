'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Eye,
  Image as ImageIcon,
  LayoutList,
  Palette,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { AnimatedPreview } from '@/components/product/animated-preview'
import { CardViewer } from '@/components/product/card-viewer'
import { WebsitePreview } from '@/components/product/website-preview'
import { formatMoneyAmount } from '@/lib/commerce/money'
import { createDefaultInvitationDesign, getTemplateCompatibilityWarnings, validateEditorForTemplate, type EditorValidationIssue } from '@/lib/invitations/editor-validation'
import { getEventLocalDateTime, localDateTimeToUtc } from '@/lib/invitations/date-time'
import type { InvitationContent, InvitationDesign, InvitationEvent, InvitationProject } from '@/lib/invitations/model'
import {
  PRODUCT_OPTION_ANIMATED_AUDIO,
  PRODUCT_OPTION_COVER_PHOTO,
  PRODUCT_OPTION_WEBSITE_SECTIONS,
  getEditorSteps,
  getWebsiteSectionSelection,
  heroPreviewAsset,
  isLightArtwork,
  previewLocaleName,
  previewLocales,
  resolvePreviewImage,
  resolvePreviewLocale,
  type EditorStep,
} from '@/lib/invitations/preview'
import { draftSnapshot, resolveCheckoutDraft, type DraftRecord } from '@/lib/invitations/drafts'
import { getDraftRepository } from '@/lib/invitations/draft-store'
import { sampleInvitationContent } from '@/lib/invitations/sample'
import { preserveInvitationOnTemplateSwitch } from '@/lib/invitations/template-switching'
import type { PackageOffer } from '@/lib/commerce/model'
import type { CustomizationField, CustomizationItemField, TemplateDefinition } from '@/lib/templates/model'
import { cn } from '@/lib/utils'
import { useInvitationDraft } from './use-invitation-draft'

type Step = EditorStep

const productNames: Record<TemplateDefinition['product'], string> = {
  'digital-card': 'Digital card',
  animated: 'Animated invitation',
  website: 'Invitation website',
}

const stepDetails: Record<Step, { label: string; icon: LucideIcon }> = {
  details: { label: 'Hosts', icon: Users },
  events: { label: 'Events', icon: CalendarDays },
  style: { label: 'Style', icon: Palette },
  photos: { label: 'Photos', icon: ImageIcon },
  product: { label: 'Product', icon: LayoutList },
}

function localize(values: Record<string, string>, locale: string, value: string): Record<string, string> {
  return { ...values, [locale]: value }
}

function currentText(values: Record<string, string>, locale: string, defaultLocale: string): string {
  return values[locale] ?? values[defaultLocale] ?? ''
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-2xl">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </div>
  )
}

function FieldLabel({ label, helpText, children }: { label: string; helpText?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {helpText && <span className="text-xs text-muted-foreground">{helpText}</span>}
    </label>
  )
}

function EditorField({
  field,
  content,
  design,
  template,
  issues,
  onContentChange,
  onDesignChange,
  onLocaleChange,
}: {
  field: CustomizationField
  content: InvitationContent
  design: InvitationDesign
  template: TemplateDefinition
  issues: EditorValidationIssue[]
  onContentChange: (content: InvitationContent) => void
  onDesignChange: (design: InvitationDesign) => void
  onLocaleChange: (locale: string) => void
}) {
  const [dateTimeDrafts, setDateTimeDrafts] = useState<Record<string, { date?: string; time?: string }>>({})
  const [timeErrors, setTimeErrors] = useState<Record<string, string>>({})
  const locale = content.defaultLocale
  const controlClass = 'h-10 rounded-xl border bg-card px-3 focus:border-primary focus:ring-3 focus:ring-primary/15 focus:outline-none'
  const invalid = issues.some((issue) => issue.fieldId === field.id) || undefined

  if (field.binding === 'hosts') {
    return (
      <Section title={field.label} hint={field.helpText}>
        {content.hosts.map((host, index) => (
          <div key={host.id} className="flex flex-col gap-2 rounded-2xl border bg-card p-3">
            <p className="text-xs font-medium text-muted-foreground">Host {index + 1}</p>
            {(field.itemFields ?? []).map((itemField) => (
              <FieldLabel key={itemField.id} label={itemField.label} helpText={itemField.helpText}>
                <input
                  type="text"
                  value={itemField.binding === 'host.name'
                    ? currentText(host.names, locale, content.defaultLocale)
                    : currentText(host.relationship ?? {}, locale, content.defaultLocale)}
                  onChange={(event) => onContentChange({
                    ...content,
                    hosts: content.hosts.map((item) => {
                      if (item.id !== host.id) return item
                      return itemField.binding === 'host.name'
                        ? { ...item, names: localize(item.names, locale, event.target.value) }
                        : { ...item, relationship: localize(item.relationship ?? {}, locale, event.target.value) }
                    }),
                  })}
                  maxLength={itemField.constraints?.maxLength}
                  required={itemField.required}
                  aria-invalid={invalid}
                  className={controlClass}
                />
              </FieldLabel>
            ))}
            <button
              type="button"
              aria-label={`Remove host ${index + 1}`}
              onClick={() => onContentChange({ ...content, hosts: content.hosts.filter((item) => item.id !== host.id) })}
              className="self-end rounded-lg px-3 py-1 text-xs text-muted-foreground hover:bg-secondary"
            >
              Remove host
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={field.constraints?.maxItems !== undefined && content.hosts.length >= field.constraints.maxItems}
          onClick={() => onContentChange({
            ...content,
            hosts: [...content.hosts, { id: crypto.randomUUID(), names: { [locale]: '' }, relationship: {} }],
          })}
          className="h-10 rounded-xl border border-dashed text-sm hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add host
        </button>
      </Section>
    )
  }

  if (field.binding === 'events') {
    const updateEvent = (id: string, update: (event: InvitationEvent) => InvitationEvent) => {
      onContentChange({ ...content, events: content.events.map((event) => event.id === id ? update(event) : event) })
    }

    return (
      <Section title={field.label} hint={field.helpText}>
        {content.events.map((event, index) => {
          const local = getEventLocalDateTime(event)
          const draft = dateTimeDrafts[event.id] ?? {}
          const date = draft.date ?? local.date
          const time = draft.time ?? local.time
          const updateLocalized = (binding: CustomizationItemField['binding'], value: string) => {
            updateEvent(event.id, (item) => {
              if (binding === 'event.title') return { ...item, title: localize(item.title, locale, value) }
              if (binding === 'event.description') return { ...item, description: localize(item.description ?? {}, locale, value) }
              if (binding === 'event.venue.name') return { ...item, venue: { ...item.venue, name: localize(item.venue?.name ?? {}, locale, value) } }
              if (binding === 'event.venue.address') return { ...item, venue: { ...item.venue, address: localize(item.venue?.address ?? {}, locale, value) } }
              if (binding === 'event.venue.mapUrl') return { ...item, venue: { ...item.venue, mapUrl: value || undefined } }
              return item
            })
          }
          const commitLocalDateTime = (nextDate: string, nextTime: string, timeZone = event.timeZone) => {
            const startsAt = localDateTimeToUtc(nextDate, nextTime, timeZone)
            if (!startsAt) {
              setTimeErrors((current) => ({ ...current, [event.id]: 'This local date and time is invalid or does not exist in the selected time zone.' }))
              return false
            }
            updateEvent(event.id, (item) => ({ ...item, startsAt, timeZone }))
            setDateTimeDrafts((current) => ({ ...current, [event.id]: {} }))
            setTimeErrors((current) => {
              const next = { ...current }
              delete next[event.id]
              return next
            })
            return true
          }
          return (
            <fieldset key={event.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-3">
              <legend className="sr-only">Event {index + 1}</legend>
              {(field.itemFields ?? []).map((itemField) => {
                if (itemField.binding === 'event.date' || itemField.binding === 'event.time' || itemField.binding === 'event.dateTime') {
                  return (
                    <FieldLabel key={itemField.id} label={itemField.label} helpText={itemField.helpText}>
                      <input
                        type={itemField.binding === 'event.date' ? 'date' : itemField.binding === 'event.time' ? 'time' : 'datetime-local'}
                        value={itemField.binding === 'event.date' ? date : itemField.binding === 'event.time' ? time : `${date}T${time}`}
                        onChange={(change) => {
                          const [dateTimeDate = '', dateTimeTime = ''] = itemField.binding === 'event.dateTime'
                            ? change.target.value.split('T')
                            : []
                          const nextDate = itemField.binding === 'event.date' ? change.target.value : itemField.binding === 'event.dateTime' ? dateTimeDate : date
                          const nextTime = itemField.binding === 'event.time' ? change.target.value : itemField.binding === 'event.dateTime' ? dateTimeTime : time
                          setDateTimeDrafts((current) => ({
                            ...current,
                            [event.id]: {
                              ...current[event.id],
                              ...(itemField.binding === 'event.date' ? { date: change.target.value } : itemField.binding === 'event.time' ? { time: change.target.value } : { date: dateTimeDate, time: dateTimeTime }),
                            },
                          }))
                          commitLocalDateTime(nextDate, nextTime)
                        }}
                        required={itemField.required}
                        aria-invalid={invalid}
                        className={controlClass}
                      />
                    </FieldLabel>
                  )
                }
                if (itemField.binding === 'event.timeZone') {
                  const timeZoneChoices = [...new Set([event.timeZone, ...(itemField.options ?? [])])]
                  return (
                    <FieldLabel key={itemField.id} label={itemField.label} helpText={itemField.helpText}>
                      <select
                        value={event.timeZone}
                        onChange={(change) => commitLocalDateTime(date, time, change.target.value)}
                        required={itemField.required}
                        aria-invalid={invalid}
                        className={controlClass}
                      >
                        {timeZoneChoices.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
                      </select>
                    </FieldLabel>
                  )
                }
                const isDescription = itemField.binding === 'event.description'
                const value = itemField.binding === 'event.title'
                  ? currentText(event.title, locale, content.defaultLocale)
                  : itemField.binding === 'event.description'
                    ? currentText(event.description ?? {}, locale, content.defaultLocale)
                    : itemField.binding === 'event.venue.name'
                      ? currentText(event.venue?.name ?? {}, locale, content.defaultLocale)
                      : itemField.binding === 'event.venue.address'
                        ? currentText(event.venue?.address ?? {}, locale, content.defaultLocale)
                        : event.venue?.mapUrl ?? ''
                return (
                  <FieldLabel key={itemField.id} label={itemField.label} helpText={itemField.helpText}>
                    {isDescription ? (
                      <textarea
                        value={value}
                        onChange={(change) => updateLocalized(itemField.binding, change.target.value)}
                        rows={3}
                        maxLength={itemField.constraints?.maxLength}
                        required={itemField.required}
                        aria-invalid={invalid}
                        className="rounded-xl border bg-card px-3 py-2 leading-relaxed focus:border-primary focus:outline-none"
                      />
                    ) : (
                      <input
                        type="text"
                        value={value}
                        onChange={(change) => updateLocalized(itemField.binding, change.target.value)}
                        maxLength={itemField.constraints?.maxLength}
                        required={itemField.required}
                        aria-invalid={invalid}
                        className={controlClass}
                      />
                    )}
                  </FieldLabel>
                )
              })}
              {timeErrors[event.id] && <p role="alert" className="text-xs text-destructive">{timeErrors[event.id]}</p>}
              <button
                type="button"
                aria-label={`Remove event ${index + 1}`}
                onClick={() => onContentChange({ ...content, events: content.events.filter((item) => item.id !== event.id) })}
                className="self-end rounded-lg px-3 py-1 text-xs text-muted-foreground hover:bg-secondary"
              >
                Remove event
              </button>
            </fieldset>
          )
        })}
        <button
          type="button"
          disabled={field.constraints?.maxItems !== undefined && content.events.length >= field.constraints.maxItems}
          onClick={() => onContentChange({
            ...content,
            events: [...content.events, {
              id: crypto.randomUUID(),
              title: { [locale]: '' },
              startsAt: '2027-02-14T12:30:00.000Z',
              timeZone: field.itemFields?.find((item) => item.binding === 'event.timeZone')?.options?.[0] ?? 'Asia/Kolkata',
              venue: {},
            }],
          })}
          className="h-10 rounded-xl border border-dashed text-sm hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add event
        </button>
      </Section>
    )
  }

  if (field.binding === 'message') {
    return (
      <FieldLabel label={field.label} helpText={field.helpText}>
        <textarea
          value={currentText(content.message, locale, content.defaultLocale)}
          onChange={(event) => onContentChange({ ...content, message: localize(content.message, locale, event.target.value) })}
          rows={4}
          maxLength={field.constraints?.maxLength}
          aria-invalid={invalid}
          className="rounded-xl border bg-card px-3 py-2 leading-relaxed focus:border-primary focus:outline-none"
        />
      </FieldLabel>
    )
  }

  if (field.binding === 'locale') {
    return (
      <FieldLabel label={field.label} helpText={field.helpText}>
        <select value={locale} onChange={(event) => onLocaleChange(event.target.value)} aria-invalid={invalid} className={controlClass}>
          {field.options && !field.options.includes(locale) && (
            <option value={locale}>{previewLocaleName(locale)} (kept, not previewed here)</option>
          )}
          {(field.options ?? []).map((code) => <option key={code} value={code}>{previewLocaleName(code)}</option>)}
        </select>
      </FieldLabel>
    )
  }

  if (field.binding === 'theme.palette') {
    return (
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">{field.label}</legend>
        <div className="flex flex-wrap gap-2">
          {template.theme.palettes.filter((palette) => !field.options || field.options.includes(palette.id)).map((palette) => (
            <button
              key={palette.id}
              type="button"
              aria-pressed={design.paletteId === palette.id}
              onClick={() => onDesignChange({ ...design, paletteId: palette.id, paletteColors: [...palette.colors] })}
              className={cn('flex items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-xs', design.paletteId === palette.id && 'border-primary ring-2 ring-primary/20')}
            >
              <span className="flex -space-x-1">
                {palette.colors.slice(0, 3).map((color, index) => <span key={`${color}-${index}`} className="size-6 rounded-full ring-1 ring-border" style={{ backgroundColor: color }} />)}
              </span>
              {palette.name}
            </button>
          ))}
        </div>
      </fieldset>
    )
  }

  if (field.binding === 'theme.fontPair') {
    return (
      <FieldLabel label={field.label}>
        <select
          value={template.theme.fontPairs.some((pair) => pair.id === design.fontPairId && (!field.options || field.options.includes(pair.id))) ? design.fontPairId : ''}
          onChange={(event) => {
            const fontPair = template.theme.fontPairs.find((pair) => pair.id === event.target.value)
            if (fontPair) onDesignChange({
              ...design,
              fontPairId: fontPair.id,
              headingFont: fontPair.headingFont,
              bodyFont: fontPair.bodyFont,
            })
          }}
          aria-invalid={invalid}
          className={controlClass}
        >
          {!template.theme.fontPairs.some((pair) => pair.id === design.fontPairId && (!field.options || field.options.includes(pair.id))) && (
            <option value="">Current typography is kept, but this template does not offer it</option>
          )}
          {template.theme.fontPairs.filter((pair) => !field.options || field.options.includes(pair.id)).map((pair) => (
            <option key={pair.id} value={pair.id}>{pair.headingFont} + {pair.bodyFont}</option>
          ))}
        </select>
      </FieldLabel>
    )
  }

  if (field.binding === 'photos' && field.type === 'image') {
    const selected = design.productOptions[PRODUCT_OPTION_COVER_PHOTO] ?? content.photos[0]?.id
    return (
      <Section title={field.label} hint={field.helpText}>
        <div className="grid grid-cols-3 gap-2">
          {content.photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              aria-label={`Use ${photo.alt[locale] ?? photo.alt[content.defaultLocale] ?? 'sample photo'} as preview image`}
              aria-pressed={selected === photo.id}
              onClick={() => onDesignChange({
                ...design,
                productOptions: { ...design.productOptions, [PRODUCT_OPTION_COVER_PHOTO]: photo.id },
              })}
              className={cn('relative aspect-square overflow-hidden rounded-xl ring-1 ring-border', selected === photo.id && 'ring-2 ring-primary')}
            >
              <Image src={photo.src} alt={photo.alt[locale] ?? photo.alt[content.defaultLocale] ?? ''} fill sizes="100px" className="object-cover" />
            </button>
          ))}
        </div>
        <button type="button" disabled className="flex h-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-sm text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50">
          <ImageIcon className="size-5" aria-hidden="true" />
          Upload unavailable: storage is not connected
        </button>
      </Section>
    )
  }

  if (field.binding === 'website.sections' && template.product === 'website') {
    const availableSections = field.options ?? template.spec.sections
    const currentSections = getWebsiteSectionSelection(template, design)
    return (
      <Section title={field.label} hint={field.helpText}>
        {availableSections.map((section) => (
          <label key={section} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm">
            {section}
            <input
              type="checkbox"
              role="switch"
              checked={currentSections.includes(section)}
              disabled={section === 'Cover'}
              onChange={() => onDesignChange({
                ...design,
                productOptions: {
                  ...design.productOptions,
                  [PRODUCT_OPTION_WEBSITE_SECTIONS]: currentSections.includes(section)
                    ? currentSections.filter((item) => item !== section)
                    : [...currentSections, section],
                },
              })}
              className="size-4 accent-[var(--primary)]"
            />
          </label>
        ))}
      </Section>
    )
  }

  if (field.binding === 'animated.audio') {
    const enabled = design.productOptions[PRODUCT_OPTION_ANIMATED_AUDIO] === true
    return (
      <Section title={field.label} hint={field.helpText}>
        <label className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm">
          Include a music track
          <input
            type="checkbox"
            role="switch"
            checked={enabled}
            onChange={(event) => onDesignChange({
              ...design,
              productOptions: { ...design.productOptions, [PRODUCT_OPTION_ANIMATED_AUDIO]: event.target.checked },
            })}
            className="size-4 accent-[var(--primary)]"
          />
        </label>
        <p className="text-xs text-muted-foreground">
          Audio playback is unavailable in this prototype. The selection is stored with your preview but no sound is produced.
        </p>
      </Section>
    )
  }

  return null
}

export function Editor({
  initialTemplateSlug,
  templates,
  offers,
  importedProject,
  draftId: draftParam,
}: {
  initialTemplateSlug: string
  templates: TemplateDefinition[]
  offers: PackageOffer[]
  /** Legacy ?project= URL payload, imported once into a draft. */
  importedProject?: InvitationProject
  /** ?draft=<id> of a previously saved browser draft. */
  draftId?: string
}) {
  const router = useRouter()
  const repository = useMemo(() => getDraftRepository(), [])
  const initialTemplate = templates.find((item) => item.slug === initialTemplateSlug) ?? templates[0]
  if (!initialTemplate) {
    throw new Error('Editor requires at least one published template.')
  }
  const adoptableImport = importedProject?.templateId === initialTemplate.id ? importedProject : undefined
  const [phase, setPhase] = useState<'loading' | 'ready'>(() => (draftParam || adoptableImport ? 'loading' : 'ready'))
  const [restoredDraft, setRestoredDraft] = useState<DraftRecord | undefined>()
  const [draftMissing, setDraftMissing] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplate.id)
  const [content, setContent] = useState<InvitationContent>(() => adoptableImport?.content ?? structuredClone(sampleInvitationContent))
  const [design, setDesign] = useState<InvitationDesign>(() => adoptableImport?.design ?? createDefaultInvitationDesign(initialTemplate))
  const [baselineSnapshot] = useState(() =>
    draftSnapshot(initialTemplate.id, adoptableImport?.content ?? sampleInvitationContent, adoptableImport?.design ?? createDefaultInvitationDesign(initialTemplate)),
  )
  const [activeStep, setActiveStep] = useState<Step>('details')
  const [edited, setEdited] = useState(Boolean(adoptableImport))
  const [validationIssues, setValidationIssues] = useState<EditorValidationIssue[]>([])
  const [validationPassed, setValidationPassed] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  useEffect(() => {
    if (phase !== 'loading') return
    // Deferred one tick: restoring reads browser storage, an external system.
    const timer = setTimeout(() => {
      if (draftParam) {
        const record = repository.get(draftParam)
        const recordTemplate = record ? templates.find((item) => item.id === record.project.templateId) : undefined
        if (record && recordTemplate) {
          setSelectedTemplateId(recordTemplate.id)
          setContent(record.project.content)
          setDesign(record.project.design)
          setRestoredDraft(record)
        } else {
          setDraftMissing(true)
        }
      } else if (adoptableImport) {
        // A draft with the imported project's id may already exist (e.g. an
        // "Edit design" round-trip). Prefer the stored draft — it can be newer
        // than the URL snapshot — and never overwrite it silently.
        const record = repository.get(adoptableImport.id)
        const recordTemplate = record ? templates.find((item) => item.id === record.project.templateId) : undefined
        if (record && recordTemplate) {
          setSelectedTemplateId(recordTemplate.id)
          setContent(record.project.content)
          setDesign(record.project.design)
          setRestoredDraft(record)
        }
      }
      setPhase('ready')
    }, 0)
    return () => clearTimeout(timer)
  }, [phase, draftParam, adoptableImport, repository, templates])

  const template = templates.find((item) => item.id === selectedTemplateId) ?? initialTemplate
  const steps = getEditorSteps(template)
  const activeSection = steps.includes(activeStep) ? activeStep : steps[0] ?? 'details'
  const defaultPalette = template.theme.palettes.find((palette) => palette.id === template.theme.defaultPaletteId)
  const defaultFontPair = template.theme.fontPairs.find((pair) => pair.id === template.theme.defaultFontPairId)
  if (!defaultPalette || !defaultFontPair) {
    throw new Error(`Template "${template.id}" has an invalid default theme selection.`)
  }
  const hasCompatibleTheme = template.theme.palettes.some((palette) => palette.id === design.paletteId)
    && template.theme.fontPairs.some((pair) => pair.id === design.fontPairId)
  const selectedPalette = template.theme.palettes.find((palette) => palette.id === design.paletteId) ?? defaultPalette
  const selectedFontPair = template.theme.fontPairs.find((pair) => pair.id === design.fontPairId) ?? defaultFontPair
  const previewLocale = resolvePreviewLocale(template, content)
  const compatibilityWarnings = getTemplateCompatibilityWarnings(template, content, design)
  const price = offers.find((offer) => offer.templateId === template.id)?.prices[0]
  const image = resolvePreviewImage(template, content, design)
  const cardImage = heroPreviewAsset(template)?.src ?? image
  const light = isLightArtwork(template)
  const visibleFields = template.customization.fields.filter((field) => {
    if (activeSection === 'details') return ['hosts', 'message', 'locale'].includes(field.binding)
    if (activeSection === 'events') return field.binding === 'events'
    if (activeSection === 'style') return ['theme.palette', 'theme.fontPair'].includes(field.binding)
    if (activeSection === 'photos') return field.binding === 'photos'
    return ['website.sections', 'animated.audio'].includes(field.binding)
  })

  const updateContent = (next: InvitationContent) => {
    setContent(next)
    setEdited(true)
    setValidationIssues([])
    setValidationPassed(false)
    setCheckoutError(null)
  }
  const updateDesign = (next: InvitationDesign) => {
    setDesign(next)
    setEdited(true)
    setCheckoutError(null)
  }

  const selectTemplate = (id: string) => {
    const nextTemplate = templates.find((item) => item.id === id)
    if (!nextTemplate) return
    const preserved = preserveInvitationOnTemplateSwitch(nextTemplate, content, design)
    setContent(preserved.content)
    setDesign(preserved.design)
    setSelectedTemplateId(id)
    setEdited(true)
    setValidationIssues([])
    setValidationPassed(false)
    setCheckoutError(null)
  }

  const changeLocale = (locale: string) => updateContent({ ...content, defaultLocale: locale })
  const runValidation = () => {
    const issues = validateEditorForTemplate(template, content, design)
    setValidationIssues(issues)
    setValidationPassed(issues.length === 0)
    return issues
  }
  const validate = () => {
    runValidation()
  }
  const draft = useInvitationDraft({
    repository,
    template,
    content,
    design,
    existing: restoredDraft
      ? { id: restoredDraft.id, createdAt: restoredDraft.createdAt, name: restoredDraft.name }
      : adoptableImport
        ? { id: adoptableImport.id }
        : undefined,
    persistedSnapshot: restoredDraft
      ? draftSnapshot(restoredDraft.project.templateId, restoredDraft.project.content, restoredDraft.project.design)
      : adoptableImport
        ? null
        : baselineSnapshot,
    enabled: phase === 'ready',
  })

  useEffect(() => {
    if (phase === 'ready' && draft.draftId) {
      router.replace(`/editor/${template.slug}?draft=${draft.draftId}`)
    }
  }, [phase, draft.draftId, template.slug, router])

  const continueToCheckout = () => {
    const issues = runValidation()
    if (issues.length > 0) return
    setCheckoutError(null)
    // saveNow cancels any pending debounced write and persists the latest
    // state synchronously — an explicit flush. Checkout only proceeds once
    // the draft id reads back from storage; the URL carries the id only.
    const result = resolveCheckoutDraft(repository, () => draft.saveNow())
    if (!result.ok) {
      setCheckoutError(
        'Your invitation could not be saved to this browser, so checkout is unavailable. Make sure browser storage is enabled, use Save draft to retry, then try again.',
      )
      return
    }
    router.push(result.href)
  }
  const draftStatusLabel = draft.status === 'saving'
    ? 'Saving draft…'
    : draft.status === 'error'
      ? 'Save failed — browser storage unavailable or full'
      : draft.status === 'saved'
        ? 'Draft saved in this browser'
        : draft.status === 'dirty' || edited
          ? 'Unsaved changes'
          : 'Preview only · not saved'

  if (phase === 'loading') {
    return (
      <div className="flex h-dvh items-center justify-center bg-secondary/50 text-sm text-muted-foreground">
        Restoring your draft…
      </div>
    )
  }
  const selectedSections = template.product === 'website' ? getWebsiteSectionSelection(template, design) : []
  const previewLocalesForTemplate = previewLocales(template)

  return (
    <div className="flex h-dvh flex-col bg-secondary/50">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-background px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href={`/templates/${template.slug}`} className="flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-secondary">
            <ArrowLeft className="size-5" aria-hidden="true" />
            <span className="sr-only">Back to template</span>
          </Link>
          <div className="min-w-0">
            <p className="truncate font-serif text-xl leading-tight">{template.name}</p>
            <p className="text-xs text-muted-foreground">
              {productNames[template.product]} · {draftStatusLabel}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => draft.saveNow()}
            title="Saves this draft to this browser only — it is not synced or backed up"
            className="hidden h-9 items-center rounded-full border bg-card px-4 text-sm hover:border-primary md:flex"
          >
            Save draft
          </button>
          <Link href={`/templates/${template.slug}`} className="hidden h-9 items-center gap-1.5 rounded-full border bg-card px-4 text-sm sm:flex">
            <Eye className="size-4" aria-hidden="true" /> Template
          </Link>
          <button type="button" onClick={continueToCheckout} className="flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground">
            Continue · {price ? formatMoneyAmount(price, price.currency === 'INR' ? 'en-IN' : 'en') : 'Price unavailable'}
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <nav aria-label="Editor steps" className="shrink-0 border-t bg-background md:w-20 md:border-t-0 md:border-r">
          <ul className="no-scrollbar flex overflow-x-auto md:flex-col md:py-3">
            {steps.map((step) => {
              const { label, icon: Icon } = stepDetails[step]
              return (
                <li key={step} className="flex-1 md:flex-none">
                  <button
                    type="button"
                    onClick={() => setActiveStep(step)}
                    aria-current={activeSection === step ? 'step' : undefined}
                    className={cn('flex w-full flex-col items-center gap-1 px-3 py-2.5 text-[11px] font-medium md:py-3', activeSection === step ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}
                  >
                    <span className={cn('flex size-9 items-center justify-center rounded-xl', activeSection === step && 'bg-primary/10')}>
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    {label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <aside className="max-h-[45vh] shrink-0 overflow-y-auto border-t bg-background p-5 md:max-h-none md:w-[360px] md:border-t-0 md:border-r md:p-6">
          {draftMissing && (
            <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
              That draft is not stored in this browser — a fresh invitation was started instead.
            </p>
          )}

          <div className="mb-6 flex flex-col gap-2">
            <label htmlFor="template-choice" className="text-sm font-medium">Selected template</label>
            <select id="template-choice" value={template.id} onChange={(event) => selectTemplate(event.target.value)} className="h-10 rounded-xl border bg-card px-3">
              {templates.map((item) => <option key={item.id} value={item.id}>{item.name} · {productNames[item.product]}</option>)}
            </select>
          </div>

          {activeSection === 'style' && (
            <div className="mb-5 rounded-xl border border-gold/30 bg-gold/5 p-3 text-sm">
              {!hasCompatibleTheme && (
                <p className="text-muted-foreground">Your current theme selection is retained. The preview uses this template’s defaults until you choose otherwise.</p>
              )}
              <button
                type="button"
                onClick={() => updateDesign({
                  ...design,
                  paletteId: defaultPalette.id,
                  paletteColors: [...defaultPalette.colors],
                  fontPairId: defaultFontPair.id,
                  headingFont: defaultFontPair.headingFont,
                  bodyFont: defaultFontPair.bodyFont,
                })}
                className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary"
              >
                <Check className="size-4" aria-hidden="true" /> Apply this template’s default theme
              </button>
            </div>
          )}

          {visibleFields.length > 0 ? (
            <div className="flex flex-col gap-6">
              {visibleFields.map((field) => (
                <EditorField
                  key={field.id}
                  field={field}
                  content={content}
                  design={design}
                  template={template}
                  issues={validationIssues}
                  onContentChange={updateContent}
                  onDesignChange={updateDesign}
                  onLocaleChange={changeLocale}
                />
              ))}
            </div>
          ) : (
            <Section title={stepDetails[activeSection].label}>
              <p className="text-sm text-muted-foreground">This template does not expose editable fields in this section.</p>
            </Section>
          )}

          {activeSection === 'details' && (
            <p className="mt-4 text-xs text-muted-foreground">Regional scripts are previewed only when this template provides sample text for that language.</p>
          )}

          {compatibilityWarnings.length > 0 && (
            <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm" role="status">
              <p className="mb-1 font-medium">Some retained content is not shown in this template</p>
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                {compatibilityWarnings.map((warning) => <li key={warning}>{warning}</li>)}
              </ul>
            </div>
          )}

          <div className="mt-6 border-t pt-4">
            <button type="button" onClick={validate} className="h-10 w-full rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground">
              Validate preview
            </button>
            <div aria-live="polite" className="mt-2 text-sm">
              {validationPassed && <p className="text-emerald-700">Required preview fields are valid.</p>}
              {draft.status === 'error' && (
                <p className="text-destructive">Draft could not be saved — browser storage is unavailable or full. Your edits remain in this preview only.</p>
              )}
              {checkoutError && (
                <p className="text-destructive" role="alert">{checkoutError}</p>
              )}
              {validationIssues.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-destructive">
                  {validationIssues.map((issue, index) => {
                    const label = template.customization.fields.find((field) => field.id === issue.fieldId)?.label ?? issue.fieldId
                    return <li key={`${issue.fieldId}-${issue.message}-${index}`}>{label}: {issue.message}</li>
                  })}
                </ul>
              )}
            </div>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Drafts autosave to this browser only — they are not synced, backed up, or stored in the URL.
          </p>
        </aside>

        <section aria-label="Live preview" className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-4 md:p-8">
          {template.product === 'digital-card' && (
            <div className="w-full max-w-3xl">
              <CardViewer
                image={cardImage}
                layoutKey={template.spec.layoutKey}
                pages={template.spec.pages}
                aspectRatio={template.spec.aspectRatio}
                locales={previewLocalesForTemplate}
                content={content}
                locale={previewLocale}
                onLocaleChange={changeLocale}
                light={light}
                paletteColors={selectedPalette.colors}
                headingFont={selectedFontPair.headingFont}
                bodyFont={selectedFontPair.bodyFont}
              />
            </div>
          )}
          {template.product === 'animated' && (
            <div className="w-full max-w-3xl rounded-3xl bg-foreground p-4 text-background md:p-6">
              <AnimatedPreview
                image={image}
                layoutKey={template.spec.layoutKey}
                scenes={template.spec.scenes}
                duration={template.spec.durationSeconds}
                content={content}
                locale={previewLocale}
                light={light}
                paletteColors={selectedPalette.colors}
                headingFont={selectedFontPair.headingFont}
                bodyFont={selectedFontPair.bodyFont}
                hasMusic={template.spec.hasMusic}
              />
            </div>
          )}
          {template.product === 'website' && (
            <div className="w-full max-w-4xl">
              <WebsitePreview
                image={image}
                layoutKey={template.spec.layoutKey}
                sections={selectedSections}
                templateName={template.name}
                slug={template.slug}
                content={content}
                locale={previewLocale}
                sampleContent={false}
                rsvp={template.spec.rsvp}
                paletteColors={selectedPalette.colors}
                light={light}
                headingFont={selectedFontPair.headingFont}
                bodyFont={selectedFontPair.bodyFont}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
