import { z } from 'zod'
import { packageDefinitionSchema, packageOfferSchema } from '../commerce/schemas.ts'
import { localeCodeSchema } from '../invitations/schemas.ts'
import {
  ANIMATED_LAYOUT_KEYS,
  CARD_LAYOUT_KEYS,
  CARD_PAGE_KINDS,
  WEBSITE_LAYOUT_KEYS,
} from './layout-keys.ts'

const paletteColorSchema = z.string().regex(/^#[\da-fA-F]{6}$/, 'Color must be a six-digit hexadecimal value.')

const fontPairSchema = z.strictObject({
  id: z.string().min(1),
  headingFont: z.string().min(1),
  bodyFont: z.string().min(1),
  supportedLocales: z.array(localeCodeSchema).min(1),
})

const customizationFieldSchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  binding: z.enum(['hosts', 'events', 'message', 'photos', 'locale', 'theme.palette', 'theme.fontPair', 'website.sections', 'animated.audio']),
  type: z.enum([
    'text',
    'textarea',
    'date',
    'time',
    'date-time',
    'select',
    'palette',
    'font',
    'image',
    'repeatable-hosts',
    'repeatable-events',
    'multi-select',
    'toggle',
  ]),
  required: z.boolean(),
  options: z.array(z.string().min(1)).optional(),
  supportedLocales: z.array(localeCodeSchema).optional(),
  helpText: z.string().min(1).optional(),
  itemFields: z.array(z.strictObject({
    id: z.string().min(1),
    label: z.string().min(1),
    binding: z.enum([
      'host.name',
      'host.relationship',
      'event.title',
      'event.description',
      'event.date',
      'event.time',
      'event.dateTime',
      'event.timeZone',
      'event.venue.name',
      'event.venue.address',
      'event.venue.mapUrl',
    ]),
    type: z.enum(['text', 'textarea', 'date', 'time', 'date-time', 'select']),
    required: z.boolean(),
    options: z.array(z.string().min(1)).optional(),
    supportedLocales: z.array(localeCodeSchema).optional(),
    helpText: z.string().min(1).optional(),
    constraints: z.strictObject({
      minLength: z.number().int().nonnegative().optional(),
      maxLength: z.number().int().positive().optional(),
    }).optional(),
  })).optional(),
  constraints: z.strictObject({
    minLength: z.number().int().nonnegative().optional(),
    maxLength: z.number().int().positive().optional(),
    minItems: z.number().int().positive().optional(),
    maxItems: z.number().int().positive().optional(),
  }).optional(),
})

export const customizationSchema = z.strictObject({
  fields: z.array(customizationFieldSchema),
}).superRefine((schema, context) => {
  const fieldIds = new Set<string>()
  const typesByBinding: Record<string, string[]> = {
    hosts: ['repeatable-hosts'],
    events: ['repeatable-events'],
    message: ['textarea'],
    photos: ['image'],
    locale: ['select'],
    'theme.palette': ['palette'],
    'theme.fontPair': ['font'],
    'website.sections': ['multi-select'],
    'animated.audio': ['toggle'],
  }
    const itemTypesByBinding: Record<string, string[]> = {
      'host.name': ['text'],
      'host.relationship': ['text'],
      'event.title': ['text'],
      'event.description': ['textarea'],
      'event.date': ['date'],
      'event.time': ['time'],
      'event.dateTime': ['date-time'],
      'event.timeZone': ['select'],
      'event.venue.name': ['text'],
      'event.venue.address': ['text'],
      'event.venue.mapUrl': ['text'],
    }

  schema.fields.forEach((field, index) => {
    if (fieldIds.has(field.id)) {
      context.addIssue({
        code: 'custom',
        path: ['fields', index, 'id'],
        message: `Duplicate customization field id "${field.id}".`,
      })
    }
    fieldIds.add(field.id)
    if (!typesByBinding[field.binding].includes(field.type)) {
      context.addIssue({
        code: 'custom',
        path: ['fields', index, 'type'],
        message: `Field type "${field.type}" is not valid for binding "${field.binding}".`,
      })
    }
    if (['hosts', 'events'].includes(field.binding) && !field.itemFields?.length) {
      context.addIssue({
        code: 'custom',
        path: ['fields', index, 'itemFields'],
        message: `Repeatable field "${field.id}" must define its editable item fields.`,
      })
    }
    if (field.itemFields?.length && !['hosts', 'events'].includes(field.binding)) {
      context.addIssue({
        code: 'custom',
        path: ['fields', index, 'itemFields'],
        message: 'Nested fields are supported only by repeatable host and event fields.',
      })
    }
    const itemIds = new Set<string>()
    field.itemFields?.forEach((itemField, itemIndex) => {
      if (itemIds.has(itemField.id)) {
        context.addIssue({
          code: 'custom',
          path: ['fields', index, 'itemFields', itemIndex, 'id'],
          message: `Duplicate nested customization field id "${itemField.id}".`,
        })
      }
      itemIds.add(itemField.id)
      if (!itemTypesByBinding[itemField.binding].includes(itemField.type)) {
        context.addIssue({
          code: 'custom',
          path: ['fields', index, 'itemFields', itemIndex, 'type'],
          message: `Field type "${itemField.type}" is not valid for binding "${itemField.binding}".`,
        })
      }
      if (itemField.type === 'select' && !itemField.options?.length) {
        context.addIssue({
          code: 'custom',
          path: ['fields', index, 'itemFields', itemIndex, 'options'],
          message: 'Field type "select" requires at least one option.',
        })
      }
    })
    if (['select', 'multi-select', 'palette', 'font'].includes(field.type) && !field.options?.length) {
      context.addIssue({
        code: 'custom',
        path: ['fields', index, 'options'],
        message: `Field type "${field.type}" requires at least one option.`,
      })
    }
  })
})

const templateBaseSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case.'),
  name: z.string().min(1),
  occasion: z.string().min(1),
  culture: z.string().min(1),
  style: z.string().min(1),
  designer: z.string().min(1),
  summary: z.string().min(1),
  features: z.array(z.string().min(1)),
  locales: z.array(z.strictObject({
    code: localeCodeSchema,
    contentStatus: z.enum(['sample-available', 'typesetting-only']),
    previewAvailable: z.boolean(),
  }).refine((locale) => locale.previewAvailable === (locale.contentStatus === 'sample-available'), {
    path: ['previewAvailable'],
    message: 'Preview availability must match the declared content status.',
  })).min(1).superRefine((locales, context) => {
    const seen = new Set<string>()
    locales.forEach((locale, index) => {
      if (seen.has(locale.code)) {
        context.addIssue({
          code: 'custom',
          path: [index, 'code'],
          message: `Duplicate locale "${locale.code}".`,
        })
      }
      seen.add(locale.code)
    })
  }),
  previewAssets: z.array(z.strictObject({
    id: z.string().min(1),
    role: z.enum(['thumbnail', 'hero', 'page', 'poster', 'screenshot']),
    src: z.string().min(1).refine((src) => src.startsWith('/') && !src.startsWith('//') && !src.includes('..'), {
      message: 'Preview asset must use a safe local path.',
    }),
    alt: z.string().min(1),
    tone: z.enum(['light', 'dark']).optional(),
  })).min(1),
  theme: z.strictObject({
    palettes: z.array(z.strictObject({
      id: z.string().min(1),
      name: z.string().min(1),
      colors: z.array(paletteColorSchema).min(1),
    })).min(1),
    defaultPaletteId: z.string().min(1),
    fontPairs: z.array(fontPairSchema).min(1),
    defaultFontPairId: z.string().min(1),
  }).superRefine((theme, context) => {
    if (!theme.palettes.some((palette) => palette.id === theme.defaultPaletteId)) {
      context.addIssue({ code: 'custom', path: ['defaultPaletteId'], message: 'Default palette must be one of the template palettes.' })
    }
    if (!theme.fontPairs.some((fontPair) => fontPair.id === theme.defaultFontPairId)) {
      context.addIssue({ code: 'custom', path: ['defaultFontPairId'], message: 'Default font pair must be one of the template font pairs.' })
    }
  }),
  customization: customizationSchema,
  familyId: z.string().min(1).optional(),
  version: z.number().int().positive(),
  status: z.enum(['draft', 'in-review', 'published', 'archived']),
  featured: z.boolean(),
  isNew: z.boolean(),
  rank: z.number().int().nonnegative(),
})

const digitalCardLayoutSchema = z.strictObject({
  layoutKey: z.enum(CARD_LAYOUT_KEYS),
  formats: z.array(z.string().min(1)).min(1),
  pageCount: z.number().int().positive(),
  aspectRatio: z.string().regex(/^\d+(?:\.\d+)?:\d+(?:\.\d+)?$/),
  pages: z.array(z.enum(CARD_PAGE_KINDS)).min(1),
}).superRefine((layout, context) => {
  if (layout.pages.length !== layout.pageCount) {
    context.addIssue({
      code: 'custom',
      path: ['pages'],
      message: `Card page sequence has ${layout.pages.length} entries but pageCount is ${layout.pageCount}.`,
    })
  }
})

const animatedLayoutSchema = z.strictObject({
  layoutKey: z.enum(ANIMATED_LAYOUT_KEYS),
  durationSeconds: z.number().int().positive(),
  scenes: z.array(z.string().min(1)).min(1),
  hasMusic: z.boolean(),
})

const websiteLayoutSchema = z.strictObject({
  layoutKey: z.enum(WEBSITE_LAYOUT_KEYS),
  sections: z.array(z.string().min(1)).min(1),
  rsvp: z.boolean(),
  eventCount: z.number().int().nonnegative(),
})

export const templateDefinitionSchema = z.discriminatedUnion('product', [
  z.strictObject({
    ...templateBaseSchema.shape,
    product: z.literal('digital-card'),
    spec: digitalCardLayoutSchema,
  }),
  z.strictObject({
    ...templateBaseSchema.shape,
    product: z.literal('animated'),
    spec: animatedLayoutSchema,
  }),
  z.strictObject({
    ...templateBaseSchema.shape,
    product: z.literal('website'),
    spec: websiteLayoutSchema,
  }),
])

export const layoutReferenceSchema = z.discriminatedUnion('product', [
  z.strictObject({ product: z.literal('digital-card'), layoutKey: z.enum(CARD_LAYOUT_KEYS) }),
  z.strictObject({ product: z.literal('animated'), layoutKey: z.enum(ANIMATED_LAYOUT_KEYS) }),
  z.strictObject({ product: z.literal('website'), layoutKey: z.enum(WEBSITE_LAYOUT_KEYS) }),
])

export const templateFamilySchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.number().int().positive(),
  visualIdentity: z.strictObject({
    palette: z.array(paletteColorSchema).min(1),
    fontPairId: z.string().min(1),
    motifs: z.array(z.string().min(1)),
  }),
})

export const templateCatalogSchema = z
  .strictObject({
    templates: z.array(templateDefinitionSchema),
    families: z.array(templateFamilySchema),
    packages: z.array(packageDefinitionSchema),
    offers: z.array(packageOfferSchema),
  })
  .superRefine((catalog, context) => {
    const reportDuplicates = <T,>(
      records: T[],
      getValue: (record: T) => string,
      path: (string | number)[],
      label: string,
    ) => {
      const seen = new Set<string>()
      records.forEach((record, index) => {
        const value = getValue(record)
        if (seen.has(value)) {
          context.addIssue({
            code: 'custom',
            path: [...path, index],
            message: `Duplicate ${label} "${value}".`,
          })
        }
        seen.add(value)
      })
    }

    reportDuplicates(catalog.templates, (template) => template.id, ['templates'], 'template id')
    reportDuplicates(catalog.templates, (template) => template.slug, ['templates'], 'template slug')
    reportDuplicates(catalog.families, (family) => family.id, ['families'], 'family id')
    reportDuplicates(catalog.packages, (pkg) => pkg.id, ['packages'], 'package id')
    reportDuplicates(catalog.offers, (offer) => offer.id, ['offers'], 'offer id')

    const templateIds = new Set(catalog.templates.map((template) => template.id))
    const packageIds = new Set(catalog.packages.map((pkg) => pkg.id))
    const familyIds = new Set(catalog.families.map((family) => family.id))

    catalog.templates.forEach((template, index) => {
      if (template.familyId && !familyIds.has(template.familyId)) {
        context.addIssue({
          code: 'custom',
          path: ['templates', index, 'familyId'],
          message: `Template "${template.id}" references unknown family "${template.familyId}".`,
        })
      }
      template.customization.fields.forEach((field, fieldIndex) => {
        if (field.binding === 'theme.palette' && field.options?.some((option) => !template.theme.palettes.some((palette) => palette.id === option))) {
          context.addIssue({
            code: 'custom',
            path: ['templates', index, 'customization', 'fields', fieldIndex, 'options'],
            message: `Palette field "${field.id}" references an unknown template palette.`,
          })
        }
        if (field.binding === 'theme.fontPair' && field.options?.some((option) => !template.theme.fontPairs.some((fontPair) => fontPair.id === option))) {
          context.addIssue({
            code: 'custom',
            path: ['templates', index, 'customization', 'fields', fieldIndex, 'options'],
            message: `Font field "${field.id}" references an unknown template font pair.`,
          })
        }
        if (field.binding === 'locale' && field.options?.some((option) => !template.locales.some((locale) => locale.code === option && locale.previewAvailable))) {
          context.addIssue({
            code: 'custom',
            path: ['templates', index, 'customization', 'fields', fieldIndex, 'options'],
            message: `Locale field "${field.id}" references a locale without preview content.`,
          })
        }
        if (field.binding === 'website.sections' && template.product !== 'website') {
          context.addIssue({
            code: 'custom',
            path: ['templates', index, 'customization', 'fields', fieldIndex, 'binding'],
            message: `Website section field "${field.id}" requires a website product layout.`,
          })
        }
        if (field.binding === 'website.sections' && template.product === 'website' && field.options?.some((option) => !template.spec.sections.includes(option))) {
          context.addIssue({
            code: 'custom',
            path: ['templates', index, 'customization', 'fields', fieldIndex, 'options'],
            message: `Website section field "${field.id}" references an unknown layout section.`,
          })
        }
        if (field.binding === 'animated.audio' && template.product !== 'animated') {
          context.addIssue({
            code: 'custom',
            path: ['templates', index, 'customization', 'fields', fieldIndex, 'binding'],
            message: `Animated audio field "${field.id}" requires an animated product layout.`,
          })
        }
      })
    })
    catalog.families.forEach((family, familyIndex) => {
      const familyTemplates = catalog.templates.filter((template) => template.familyId === family.id)
      if (familyTemplates.length === 0) {
        context.addIssue({
          code: 'custom',
          path: ['families', familyIndex, 'id'],
          message: `Template family "${family.id}" has no variants.`,
        })
      }
      familyTemplates.forEach((template) => {
        if (!template.theme.fontPairs.some((fontPair) => fontPair.id === family.visualIdentity.fontPairId)) {
          context.addIssue({
            code: 'custom',
            path: ['families', familyIndex, 'visualIdentity', 'fontPairId'],
            message: `Family font pair "${family.visualIdentity.fontPairId}" is not available on variant "${template.id}".`,
          })
        }
      })
    })

    catalog.offers.forEach((offer, index) => {
      if (!templateIds.has(offer.templateId)) {
        context.addIssue({
          code: 'custom',
          path: ['offers', index, 'templateId'],
          message: `Package offer "${offer.id}" references unknown template "${offer.templateId}".`,
        })
      }
      if (!packageIds.has(offer.packageId)) {
        context.addIssue({
          code: 'custom',
          path: ['offers', index, 'packageId'],
          message: `Package offer "${offer.id}" references unknown package "${offer.packageId}".`,
        })
      }
    })

    const publishedOffers = new Set(catalog.offers.filter((offer) => offer.published).map((offer) => offer.templateId))
    catalog.templates.forEach((template, index) => {
      if (template.status === 'published' && !publishedOffers.has(template.id)) {
        context.addIssue({
          code: 'custom',
          path: ['templates', index, 'status'],
          message: `Published template "${template.id}" must have at least one published package offer.`,
        })
      }
    })
  })

export function parseTemplateCatalog(input: unknown) {
  const result = templateCatalogSchema.safeParse(input)
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'catalog'}: ${issue.message}`)
      .join('\n')
    throw new Error(`Template catalog validation failed:\n${details}`)
  }
  return result.data
}
