export type ProductType = 'digital-card' | 'animated' | 'website'

export type Occasion =
  | 'Wedding'
  | 'Engagement'
  | 'Mehndi'
  | 'Sangeet'
  | 'Birthday'
  | 'Housewarming'
  | 'Corporate'

export type Culture = 'North Indian' | 'South Indian' | 'Rajasthani' | 'International' | 'Universal'

export type Style = 'Royal' | 'Traditional' | 'Modern' | 'Minimal' | 'Festive' | 'Art Deco' | 'Whimsical'

export type Language = 'English' | 'Hindi' | 'Tamil' | 'Telugu' | 'Gujarati' | 'Marathi' | 'Bengali'

export interface Money {
  amount: number
  currency: 'INR'
}

export interface Template {
  id: string
  slug: string
  name: string
  product: ProductType
  occasion: Occasion
  culture: Culture
  style: Style
  languages: Language[]
  price: Money
  image: string
  palette: string[]
  designer: string
  summary: string
  features: string[]
  editorsPick?: boolean
  isNew?: boolean
  /** Used for "Popular" sort only. Never displayed as a metric. */
  rank: number
  digital?: { formats: string[]; pages: number; aspect: string }
  animated?: { durationSec: number; scenes: string[]; music: boolean }
  website?: { sections: string[]; rsvp: boolean; events: number }
}

export interface Product {
  type: ProductType
  name: string
  slug: string
  tagline: string
  description: string
  startingPrice: Money
  delivery: string
  image: string
  includes: string[]
}

export interface TemplateFilters {
  product?: ProductType
  occasion?: Occasion
  culture?: Culture
  style?: Style
  language?: Language
  maxPrice?: number
  q?: string
  sort?: 'popular' | 'new' | 'price-asc' | 'price-desc'
}

export type InvitationStatus = 'Draft' | 'In review' | 'Published' | 'Scheduled'

export interface CustomerInvitation {
  id: string
  title: string
  templateSlug: string
  product: ProductType
  status: InvitationStatus
  eventDate: string
  updatedAt: string
  guests: number
  rsvpYes: number
  rsvpNo: number
  rsvpPending: number
  views: number
  publicSlug?: string
}

export interface Guest {
  id: string
  name: string
  side: 'Bride' | 'Groom' | 'Family' | 'Friends'
  phone: string
  events: string[]
  status: 'Attending' | 'Declined' | 'Awaiting'
  partySize: number
}

export interface Order {
  id: string
  customer: string
  email: string
  country: string
  item: string
  product: ProductType | 'bespoke'
  amount: Money
  status: 'Paid' | 'Pending' | 'Refunded' | 'In production'
  date: string
}
