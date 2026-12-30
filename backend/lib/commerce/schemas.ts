import { z } from 'zod'
import { isSupportedCurrencyCode } from './money.ts'

export const currencyCodeSchema = z
  .string()
  .regex(/^[A-Z]{3}$/, 'Currency must be an uppercase ISO 4217 code.')
  .refine(isSupportedCurrencyCode, 'Currency is not supported by the runtime ISO 4217 registry.')

export const moneyAmountSchema = z.strictObject({
  currency: currencyCodeSchema,
  amountMinor: z.number().int().safe().nonnegative(),
})

const revisionPolicySchema = z.union([
  z.strictObject({
    limit: z.number().int().nonnegative(),
    periodDays: z.number().int().positive().optional(),
  }),
  z.strictObject({
    limit: z.union([z.literal('unlimited'), z.literal('not-applicable')]),
    periodDays: z.number().int().positive().optional(),
  }),
])

const deliveryEstimateSchema = z
  .strictObject({
    minimum: z.number().finite().nonnegative(),
    maximum: z.number().finite().nonnegative(),
    unit: z.enum(['hours', 'business-days', 'calendar-days']),
  })
  .refine((estimate) => estimate.maximum >= estimate.minimum, {
    path: ['maximum'],
    message: 'Maximum delivery estimate must be at least the minimum.',
  })

const linkValiditySchema = z.union([
  z.strictObject({
    duration: z.number().int().positive(),
    unit: z.enum(['days', 'months', 'years']),
  }),
  z.literal('permanent'),
])

export const packageDefinitionSchema = z.strictObject({
  id: z.string().min(1),
  version: z.number().int().positive(),
  name: z.string().min(1),
  serviceLevel: z.enum(['diy', 'designer-assisted', 'bespoke']),
  includedFeatureIds: z.array(z.string().min(1)),
  revisionPolicy: revisionPolicySchema.optional(),
  deliveryEstimate: deliveryEstimateSchema.optional(),
  linkValidity: linkValiditySchema.optional(),
})

export const packageOfferSchema = z.strictObject({
  id: z.string().min(1),
  packageId: z.string().min(1),
  templateId: z.string().min(1),
  prices: z.array(moneyAmountSchema).min(1),
  taxTreatment: z.enum(['included', 'excluded', 'calculated-separately']),
  taxPolicyRef: z.string().min(1).optional(),
  published: z.boolean(),
}).superRefine((offer, context) => {
  const currencies = new Set<string>()
  offer.prices.forEach((price, index) => {
    if (currencies.has(price.currency)) {
      context.addIssue({
        code: 'custom',
        path: ['prices', index, 'currency'],
        message: `Duplicate price currency "${price.currency}" in package offer "${offer.id}".`,
      })
    }
    currencies.add(price.currency)
  })
})

export const packagePurchaseSnapshotSchema = z.strictObject({
  packageId: z.string().min(1),
  packageVersion: z.number().int().positive(),
  name: z.string().min(1),
  price: moneyAmountSchema,
  includedFeatureIds: z.array(z.string().min(1)),
  revisionPolicy: revisionPolicySchema.optional(),
  deliveryEstimate: deliveryEstimateSchema.optional(),
  linkValidity: linkValiditySchema.optional(),
  taxTreatment: z.enum(['included', 'excluded', 'calculated-separately']),
  templateId: z.string().min(1),
  templateVersion: z.number().int().positive(),
  capturedAt: z.iso.datetime(),
})
