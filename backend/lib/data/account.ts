import type { CustomerInvitation, Guest } from '../types'

/** Demo account data for the prototype dashboard. Replace with per-user queries. */
export const demoUser = {
  name: 'Ishita Mehra',
  email: 'ishita@example.com',
  initials: 'IM',
  country: 'India',
}

export const demoInvitations: CustomerInvitation[] = [
  {
    id: 'inv_101',
    title: 'Ishita & Kabir — Wedding',
    templateSlug: 'udaipur-palace',
    product: 'website',
    status: 'Published',
    eventDate: '2027-02-14',
    updatedAt: '2026-12-27',
    guests: 248,
    rsvpYes: 132,
    rsvpNo: 18,
    rsvpPending: 98,
    views: 1204,
    publicSlug: 'ishita-kabir',
  },
  {
    id: 'inv_102',
    title: 'Mehndi Evening',
    templateSlug: 'genda-phool-mehndi',
    product: 'animated',
    status: 'Published',
    eventDate: '2027-02-12',
    updatedAt: '2026-12-22',
    guests: 120,
    rsvpYes: 0,
    rsvpNo: 0,
    rsvpPending: 0,
    views: 486,
  },
  {
    id: 'inv_103',
    title: 'Wedding card — print version',
    templateSlug: 'jharokha-emerald',
    product: 'digital-card',
    status: 'Draft',
    eventDate: '2027-02-14',
    updatedAt: '2026-12-28',
    guests: 0,
    rsvpYes: 0,
    rsvpNo: 0,
    rsvpPending: 0,
    views: 0,
  },
]

export const demoGuests: Guest[] = [
  { id: 'g1', name: 'Rohan & Priya Malhotra', side: 'Groom', phone: '+91 98•••• 4410', events: ['Mehndi', 'Wedding'], status: 'Attending', partySize: 2 },
  { id: 'g2', name: 'Sunita Mehra', side: 'Bride', phone: '+91 98•••• 1022', events: ['Haldi', 'Mehndi', 'Sangeet', 'Wedding'], status: 'Attending', partySize: 1 },
  { id: 'g3', name: 'James & Olivia Carter', side: 'Friends', phone: '+44 77•••• 9013', events: ['Sangeet', 'Wedding'], status: 'Attending', partySize: 2 },
  { id: 'g4', name: 'Aarav Shah', side: 'Friends', phone: '+91 99•••• 7734', events: ['Wedding'], status: 'Awaiting', partySize: 1 },
  { id: 'g5', name: 'Nisha & Varun Iyer', side: 'Bride', phone: '+65 91•••• 2280', events: ['Wedding', 'Reception'], status: 'Declined', partySize: 2 },
  { id: 'g6', name: 'The Bhatia Family', side: 'Family', phone: '+91 97•••• 5501', events: ['Haldi', 'Mehndi', 'Sangeet', 'Wedding', 'Reception'], status: 'Attending', partySize: 5 },
  { id: 'g7', name: 'Dr. Kavita Rao', side: 'Groom', phone: '+1 415•••• 3390', events: ['Reception'], status: 'Awaiting', partySize: 1 },
  { id: 'g8', name: 'Sameer Khanna', side: 'Groom', phone: '+971 50•••• 2204', events: ['Sangeet', 'Wedding'], status: 'Awaiting', partySize: 2 },
]

export const demoEvents = [
  { name: 'Haldi', date: '2027-02-12T10:00:00+05:30', venue: 'Courtyard, Jagmandir Palace', dress: 'Yellow & white' },
  { name: 'Mehndi', date: '2027-02-12T16:00:00+05:30', venue: 'Zenana Mahal Gardens', dress: 'Festive greens' },
  { name: 'Sangeet', date: '2027-02-13T19:30:00+05:30', venue: 'Durbar Hall', dress: 'Indo-western glamour' },
  { name: 'Wedding', date: '2027-02-14T18:00:00+05:30', venue: 'Lakeside Terrace', dress: 'Traditional' },
  { name: 'Reception', date: '2027-02-15T20:00:00+05:30', venue: 'Crystal Ballroom', dress: 'Black tie' },
]
