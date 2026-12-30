import { z } from 'zod'
import { packagePurchaseSnapshotSchema } from '../commerce/schemas.ts'

export const localeCodeSchema = z.string().refine((locale) => {
  try {
    const canonicalLocales = Intl.getCanonicalLocales(locale)
    return canonicalLocales.length === 1 && canonicalLocales[0] === locale
  } catch {
    return false
  }
}, 'Locale must be a canonical BCP 47 language tag.')

export const localizedTextSchema = z.record(localeCodeSchema, z.string())

const hostSchema = z.strictObject({
  id: z.string().min(1),
  names: localizedTextSchema,
  relationship: localizedTextSchema.optional(),
  displayRole: localizedTextSchema.optional(),
})

const venueSchema = z.strictObject({
  name: localizedTextSchema.optional(),
  address: localizedTextSchema.optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  mapUrl: z.url().refine((value) => ['http:', 'https:'].includes(new URL(value).protocol)).optional(),
}).superRefine((venue, context) => {
  if ((venue.latitude === undefined) !== (venue.longitude === undefined)) {
    context.addIssue({
      code: 'custom',
      path: ['longitude'],
      message: 'Latitude and longitude must be provided together.',
    })
  }
})

const photoSchema = z.strictObject({
  id: z.string().min(1),
  src: z.string().min(1),
  alt: localizedTextSchema,
  role: z.string().min(1).optional(),
})

const eventSchema = z
  .strictObject({
    id: z.string().min(1),
    title: localizedTextSchema,
    description: localizedTextSchema.optional(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime().optional(),
    timeZone: z.string().min(1).refine((timeZone) => {
      try {
        new Intl.DateTimeFormat('en', { timeZone }).format(0)
        return true
      } catch {
        return false
      }
    }, 'Time zone must be a valid IANA time-zone identifier.'),
    venue: venueSchema.optional(),
  })
  .superRefine((event, context) => {
    if (event.endsAt && Date.parse(event.endsAt) <= Date.parse(event.startsAt)) {
      context.addIssue({
        code: 'custom',
        path: ['endsAt'],
        message: 'Event end time must be after its start time.',
      })
    }
  })

export const invitationContentSchema = z
  .strictObject({
    defaultLocale: localeCodeSchema,
    hosts: z.array(hostSchema),
    events: z.array(eventSchema),
    message: localizedTextSchema,
    photos: z.array(photoSchema),
  })
  .superRefine((content, context) => {
    const checkUniqueIds = (records: { id: string }[], field: string) => {
      const seen = new Set<string>()
      records.forEach((record, index) => {
        if (seen.has(record.id)) {
          context.addIssue({
            code: 'custom',
            path: [field, index, 'id'],
            message: `Duplicate ${field.slice(0, -1)} id "${record.id}".`,
          })
        }
        seen.add(record.id)
      })
    }

    checkUniqueIds(content.hosts, 'hosts')
    checkUniqueIds(content.events, 'events')
    checkUniqueIds(content.photos, 'photos')
  })

export const invitationProjectSchema = z.strictObject({
  id: z.string().min(1),
  templateId: z.string().min(1),
  templateVersion: z.number().int().positive(),
  content: invitationContentSchema,
  design: z.strictObject({
    paletteId: z.string().min(1),
    paletteColors: z.array(z.string().regex(/^#[\da-fA-F]{6}$/)).min(1),
    fontPairId: z.string().min(1),
    headingFont: z.string().min(1),
    bodyFont: z.string().min(1),
    productOptions: z.record(z.string(), z.union([z.string(), z.boolean(), z.array(z.string())])),
  }),
  packageSnapshot: packagePurchaseSnapshotSchema.optional(),
})
