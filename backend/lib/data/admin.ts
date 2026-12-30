import type { Order } from '../types'

/** Sample operational data for the admin prototype. Not real business figures. */
export const revenueByMonth = [
  { month: 'Jul', cards: 182000, animated: 96000, websites: 141000, bespoke: 60000 },
  { month: 'Aug', cards: 165000, animated: 104000, websites: 152000, bespoke: 45000 },
  { month: 'Sep', cards: 214000, animated: 131000, websites: 188000, bespoke: 90000 },
  { month: 'Oct', cards: 286000, animated: 172000, websites: 244000, bespoke: 120000 },
  { month: 'Nov', cards: 341000, animated: 219000, websites: 312000, bespoke: 165000 },
  { month: 'Dec', cards: 368000, animated: 244000, websites: 356000, bespoke: 150000 },
]

export const ordersByRegion = [
  { region: 'India', orders: 1840 },
  { region: 'UAE', orders: 212 },
  { region: 'UK', orders: 164 },
  { region: 'USA', orders: 151 },
  { region: 'Singapore', orders: 74 },
  { region: 'Canada', orders: 63 },
]

export const recentOrders: Order[] = [
  { id: 'NM-20491', customer: 'Ishita Mehra', email: 'ishita@example.com', country: 'IN', item: 'Udaipur Palace', product: 'website', amount: { amount: 3999, currency: 'INR' }, status: 'Paid', date: '2026-12-28' },
  { id: 'NM-20490', customer: 'Daniel Fernandes', email: 'daniel@example.com', country: 'AE', item: 'Midnight Deco', product: 'animated', amount: { amount: 1499, currency: 'INR' }, status: 'Paid', date: '2026-12-28' },
  { id: 'NM-20489', customer: 'Lakshmi Narayanan', email: 'lakshmi@example.com', country: 'IN', item: 'Thoranam Kanchi', product: 'digital-card', amount: { amount: 699, currency: 'INR' }, status: 'Pending', date: '2026-12-28' },
  { id: 'NM-20488', customer: 'Sophie & Raj Patel', email: 'sophie@example.com', country: 'GB', item: 'Bespoke suite — 3 events', product: 'bespoke', amount: { amount: 45000, currency: 'INR' }, status: 'In production', date: '2026-12-27' },
  { id: 'NM-20487', customer: 'Harpreet Gill', email: 'harpreet@example.com', country: 'CA', item: 'Genda Phool Mehndi', product: 'animated', amount: { amount: 1499, currency: 'INR' }, status: 'Paid', date: '2026-12-27' },
  { id: 'NM-20486', customer: 'Rahul Verma', email: 'rahul@example.com', country: 'IN', item: 'Toran Griha Pravesh', product: 'digital-card', amount: { amount: 499, currency: 'INR' }, status: 'Refunded', date: '2026-12-26' },
  { id: 'NM-20485', customer: 'Mei Lin Tan', email: 'meilin@example.com', country: 'SG', item: 'Garden Vows', product: 'website', amount: { amount: 3499, currency: 'INR' }, status: 'Paid', date: '2026-12-26' },
  { id: 'NM-20484', customer: 'Aditya Rao', email: 'aditya@example.com', country: 'US', item: 'Kanchi Silk', product: 'website', amount: { amount: 3499, currency: 'INR' }, status: 'Paid', date: '2026-12-25' },
]

export const bespokeRequests = [
  { id: 'BR-318', client: 'Sophie & Raj Patel', events: 3, stage: 'Design round 2', designer: 'Meera Raghavan', due: '2027-01-06', budget: 45000 },
  { id: 'BR-317', client: 'Kapoor Family', events: 5, stage: 'Brief received', designer: 'Unassigned', due: '2027-01-10', budget: 75000 },
  { id: 'BR-316', client: 'Zara & Imran', events: 2, stage: 'Final approval', designer: 'Arjun Kapoor', due: '2027-01-02', budget: 30000 },
  { id: 'BR-315', client: 'Hartmann GmbH', events: 1, stage: 'Delivered', designer: 'Clara Weiss', due: '2026-12-20', budget: 20000 },
]

export const designerSubmissions = [
  { id: 'SUB-88', name: 'Lotus Pond Haldi', designer: 'Ananya Das', product: 'animated' as const, submitted: '2026-12-27', status: 'Needs review' },
  { id: 'SUB-87', name: 'Bengal Alpona', designer: 'Ananya Das', product: 'digital-card' as const, submitted: '2026-12-24', status: 'Changes requested' },
  { id: 'SUB-86', name: 'Coastal Konkan', designer: 'Meera Raghavan', product: 'website' as const, submitted: '2026-12-21', status: 'Approved' },
]
