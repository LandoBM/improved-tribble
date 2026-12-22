import { useEffect, useState } from 'react'
import { sampleState } from './data.js'

const KEY = 'gym-redesign-v1'
const load = () => {
  try { return { ...sampleState(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return sampleState() }
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

// The club from the most recent visit; home club only if there are no visits yet.
export const lastVisit = (s) => s.visits.reduce((a, v) => (!a || v.t > a.t ? v : a), null)
export const lastClubId = (s) => lastVisit(s)?.club ?? s.member.homeClub

export function useStore() {
  const [s, set] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode */ } }, [s])
  const patch = (fn) => set((old) => ({ ...old, ...fn(old) }))
  return {
    s,
    checkIn: (clubId, area) => patch((o) => ({ visits: [{ id: uid(), club: clubId, t: Date.now(), area }, ...o.visits] })),
    book: (b) => patch((o) => ({ bookings: [...o.bookings, { id: uid(), ...b }] })),
    cancel: (id) => patch((o) => ({ bookings: o.bookings.filter((b) => b.id !== id) })),
    toggleFavorite: (id) => patch((o) => ({ favorites: o.favorites.includes(id) ? o.favorites.filter((f) => f !== id) : [...o.favorites, id] })),
    saveMember: (m) => patch((o) => ({ member: { ...o.member, ...m } })),
    addPass: (guest) => patch((o) => ({ passes: [{ id: uid(), guest, t: Date.now() }, ...o.passes] })),
    setClubPhoto: (id, src) => patch((o) => {
      const clubPhotos = { ...o.clubPhotos }
      if (src) clubPhotos[id] = src; else delete clubPhotos[id]
      return { clubPhotos }
    }),
    toggleNear: () => patch((o) => ({ nearPrompt: !o.nearPrompt })),
    signOut: () => patch(() => ({ session: false })),
    signIn: () => patch(() => ({ session: true })),
    link: (name) => patch((o) => ({ linked: { ...o.linked, [name]: Date.now() } })),
    unlink: (name) => patch((o) => { const linked = { ...o.linked }; delete linked[name]; return { linked } }),
    // A new member starts empty, so Check in opens on their home club.
    signUp: (m, provider) => patch(() => ({
      session: true, linked: provider ? { [provider]: Date.now() } : {}, joined: Date.now(), visits: [], bookings: [], passes: [], favorites: [m.homeClub],
      member: { phone: '', ...m, since: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) },
    })),
    reset: () => set({ ...sampleState(), session: true }),
  }
}
