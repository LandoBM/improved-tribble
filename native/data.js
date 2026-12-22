// Real club names and addresses. Everything else here is sample data:
// swap these exports for API calls when you connect a backend.
export const CLUBS = [
  { id: 'ptc', name: 'Norcross – Peachtree Corners', address: '6131 Peachtree Pkwy, Peachtree Corners, GA 30092' },
  { id: 'lenox', name: 'Lenox/Buckhead', address: '3232 Peachtree Rd NE, Atlanta, GA 30305' },
  { id: 'brookhaven', name: 'Brookhaven', address: '755 Brookhaven Ave NE, Atlanta, GA 30319' },
  { id: 'toco', name: 'Toco Hills', address: '2880 N Druid Hills Rd NE, Atlanta, GA 30329' },
  { id: 'peachtree', name: 'Atlanta – Peachtree Rd', address: '3535 Peachtree Rd NE, Suite 300, Atlanta, GA 30326' },
  { id: 'ansley', name: 'Ansley Mall', address: '1544 Piedmont Ave NE, Suite 115, Atlanta, GA 30324' },
  { id: 'midtown', name: 'Midtown', address: '75 Fifth St NW, Suite E, Atlanta, GA 30308' },
  { id: 'atlantic', name: 'Atlantic Station', address: '261 19th St, Suite 1140, Atlanta, GA 30363' },
  { id: 'akers', name: 'Akers Mill', address: '2995 Cobb Pkwy, Atlanta, GA 30339' },
]
// Storefront photos. Metro needs every image named up front, so a new club
// photo is one file in src/assets/clubs plus one line here.
const STOREFRONTS = {
  lenox: require('../src/assets/clubs/lenox.jpg'),
}
const EXAMPLE = require('../src/assets/clubs/example.jpg')
export const clubPhoto = (id, addedUri) => {
  const own = addedUri ? { uri: addedUri } : STOREFRONTS[id]
  return own ? { src: own, example: false } : { src: EXAMPLE, example: true }
}
export const club = (id) => CLUBS.find((c) => c.id === id) ?? CLUBS[0]

export const SERVICES = {
  training: { name: 'Personal training', length: '55 min', hours: [6, 7, 9, 11, 14, 16, 17, 18, 19] },
  courts: { name: 'Courts', length: '60 min', hours: [6, 8, 10, 12, 15, 17, 18, 19, 20] },
  pickleball: { name: 'Pickleball', length: '60 min', hours: [7, 9, 10, 13, 16, 17, 18, 20, 21] },
}

// day: 0 is Sunday
export const CLASSES = [
  { id: 'c1', name: 'Cycle', kind: 'Cycle', hour: 6, days: [1, 3, 5], length: '45 min' },
  { id: 'c2', name: 'Body sculpt', kind: 'Strength', hour: 9, days: [1, 2, 4, 6], length: '55 min' },
  { id: 'c3', name: 'Yoga', kind: 'Yoga', hour: 10, days: [0, 2, 4, 6], length: '60 min' },
  { id: 'c4', name: 'Aqua fitness', kind: 'Pool', hour: 11, days: [1, 3, 5, 6], length: '45 min' },
  { id: 'c5', name: 'Studio Zone circuit', kind: 'Studio Zone', hour: 17, days: [1, 2, 3, 4, 5], length: '40 min' },
  { id: 'c6', name: 'Cycle', kind: 'Cycle', hour: 18, days: [0, 2, 4], length: '45 min' },
  { id: 'c7', name: 'Studio Zone strength', kind: 'Studio Zone', hour: 12, days: [0, 2, 4, 6], length: '40 min' },
  { id: 'c8', name: 'Power lift', kind: 'Strength', hour: 19, days: [1, 3, 5, 0], length: '55 min' },
]
export const KINDS = ['All', 'Strength', 'Cycle', 'Yoga', 'Pool', 'Studio Zone']

// ---- dates, always in local time
export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes())
export const at = (day, hour) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour).getTime()
export const time = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
export function day(t) {
  const diff = Math.round((startOfDay(new Date(t)) - startOfDay(new Date())) / 864e5)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

// Sample availability: the same slot is always full for a given club and day.
export const isFull = (clubId, service, t) => {
  let h = 0
  for (const ch of clubId + service + t) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % 4 === 0
}

export function sampleState() {
  const ago = (n, h) => at(addDays(new Date(), -n), h)
  return {
    member: { name: 'Landon Murray', email: '', phone: '', homeClub: 'ptc', since: 'April 2021' },
    // Newest visit decides which club Check in opens on.
    visits: [
      { id: 'v1', club: 'lenox', t: ago(2, 18) },
      { id: 'v2', club: 'ptc', t: ago(5, 7) },
      { id: 'v3', club: 'brookhaven', t: ago(8, 17) },
      { id: 'v4', club: 'ptc', t: ago(11, 7) },
    ],
    bookings: [],
    favorites: ['ptc'],
    passes: [],
    clubPhotos: {}, // photos added in Settings: club id to file name
    nearPrompt: true,
    linked: {}, // connected sign-ins: { Apple: time, Google: time }
    session: false, // signed in or not
  }
}

// ---- billing. Sample price: set the real plan name and dues here.
export const PLAN = { name: 'Monthly membership dues', amount: 49.99, billingDay: 2 }
export const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const longDate = (t) => new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
export function invoices(joined = 0, count = 12) {
  const now = new Date(), latest = now.getDate() >= PLAN.billingDay ? 0 : 1
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - latest - i, PLAN.billingDay)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    return { key, number: `SAMPLE-${key}`, t: +d, end: +new Date(d.getFullYear(), d.getMonth() + 1, PLAN.billingDay - 1), amount: PLAN.amount,
      month: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) }
  }).filter((inv) => inv.t >= joined)
}

// ---- wording
export const mid = (t) => day(t).replace(/^(T|Y)(?=o|e)/, (x) => x.toLowerCase()) // day name inside a sentence
