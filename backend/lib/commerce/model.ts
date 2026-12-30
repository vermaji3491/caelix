export interface MoneyAmount {
  /** ISO 4217 currency code. */
  currency: string
  /** Integer amount in the currency's minor unit. */
  amountMinor: number
}

export type ServiceLevel = 'diy' | 'designer-assisted' | 'bespoke'

export type RevisionPolicy =
  | { limit: number; periodDays?: number }
  | { limit: 'unlimited' | 'not-applicable'; periodDays?: number }

export interface DeliveryEstimate {
  minimum: number
  maximum: number
  unit: 'hours' | 'business-days' | 'calendar-days'
}

export type LinkValidity =
  | { duration: number; unit: 'days' | 'months' | 'years' }
  | 'permanent'

export interface PackageDefinition {
  id: string
  version: number
  name: string
  serviceLevel: ServiceLevel
  includedFeatureIds: string[]
  revisionPolicy?: RevisionPolicy
  deliveryEstimate?: DeliveryEstimate
  linkValidity?: LinkValidity
}

export interface PackageOffer {
  id: string
  packageId: string
  templateId: string
  prices: MoneyAmount[]
  taxTreatment: 'included' | 'excluded' | 'calculated-separately'
  taxPolicyRef?: string
  published: boolean
}

export interface PackagePurchaseSnapshot {
  packageId: string
  packageVersion: number
  name: string
  price: MoneyAmount
  includedFeatureIds: string[]
  revisionPolicy?: RevisionPolicy
  deliveryEstimate?: DeliveryEstimate
  linkValidity?: LinkValidity
  taxTreatment: PackageOffer['taxTreatment']
  templateId: string
  templateVersion: number
  capturedAt: string
}
