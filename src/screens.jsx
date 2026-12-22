import { useCallback, useEffect, useMemo, useState } from 'react'
import qrcode from 'qrcode-generator'
import * as A from './art.jsx'
import { Brand, PROVIDERS, Sheet } from './linking.jsx'
import training from './assets/training.jpg'
import courts from './assets/courts.jpg'
import pickleball from './assets/pickleball.jpg'
import tileClasses from './assets/tile-classes.jpg'
import tilePickleball from './assets/tile-pickleball.jpg'
import tileTraining from './assets/tile-training.jpg'
import tileStudio from './assets/tile-studio.jpg'
import guest from './assets/guest.jpg'
import { clubPhoto, CLUBS, SERVICES, CLASSES, KINDS, club, addDays, startOfDay, at, time, day, isFull, invoices, money, longDate, PLAN } from './data.js'
import { invoicePdf, fileName, getSaver } from './invoice.js'
import { lastVisit, lastClubId } from './store.js'

// ---------- shared pieces
const wrap = (name) => name.replace('/', '/\u200b') // lets "Lenox/Buckhead" break after the slash
const mid = (t) => day(t).replace(/^T(oday|omorrow)/, 't$1') // day name inside a sentence
const first = (s) => s.member.name.trim().split(/\s+/)[0] || 'friend'
const upcoming = (s) => s.bookings.filter((b) => b.t > Date.now()).sort((a, b) => a.t - b.t)

function QR({ text, size = 200 }) {
  const { d, n } = useMemo(() => {
    const q = qrcode(0, 'M'); q.addData(text); q.make()
    const n = q.getModuleCount(); let d = ''
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
    return { d, n }
  }, [text])
  return <svg role="img" aria-label="Sample code" width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges"><path d={d} /></svg>
}

function Days({ value, onChange }) {
  const days = Array.from({ length: 6 }, (_, i) => addDays(startOfDay(new Date()), i))
  return (
    <div className="days" role="group" aria-label="Day">
      {days.map((d) => (
        <button key={+d} aria-pressed={+d === +value} onClick={() => onChange(d)}>
          {d.toLocaleDateString('en-US', { weekday: 'short' })}<b>{d.getDate()}</b>
        </button>
      ))}
    </div>
  )
}

export function ClubSelect({ value, onChange, label = 'Club' }) {
  return (
    <label className="field">{label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {CLUBS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </label>
  )
}

const Switch = ({ on, flip, children }) => (
  <button className="switch" role="switch" aria-checked={on} onClick={flip}><span>{children}</span><i /></button>
)
const Empty = ({ title, children }) => <div className="card empty"><h2>{title}</h2><p>{children}</p></div>

// ---------- home
const TILES = [
  ['classes', 'Class schedule', tileClasses], ['book-pickleball', 'Pickleball', tilePickleball],
  ['book-training', 'Personal training', tileTraining], ['studio-zone', 'Studio Zone', tileStudio],
]
function Home({ s, go }) {
  const next = upcoming(s)[0]
  const last = lastVisit(s)
  const photo = clubPhoto(lastClubId(s), s.clubPhotos)
  return <>
    <div>
      <h1>Let’s lift, {first(s)}</h1>
      <p>{next ? `Next up: ${next.name}, ${mid(next.t)} at ${time(next.t)}` : 'Nothing booked yet. The floor’s open.'}</p>
    </div>
    <button className="hero" onClick={() => go('check-in')}>
      <img src={photo.src} alt="" />
      {photo.example && <span className="tag">Example storefront</span>}
      <span className="heroText">
        <small>{last ? `Last visit ${day(last.t).replace(/^[TY](?=o|e)/, (x) => x.toLowerCase())}` : 'Your home club'}</small>
        <strong>{club(lastClubId(s)).name}</strong>
      </span>
      <span className="btn gold">Check in</span>
    </button>
    <div className="tiles">
      {TILES.map(([route, label, photo]) => <button key={route} onClick={() => go(route)}><img src={photo} alt="" /><b>{label}</b></button>)}
    </div>
    <div className="three">
      <button className="btn line" onClick={() => go('clubs')}>Find club</button>
      <button className="btn line" onClick={() => go('guest-pass')}>Guest pass</button>
      <button className="btn line" onClick={() => go('favorites')}>Favorites</button>
    </div>
  </>
}

// ---------- check in: opens on the last club visited, not the home club
function CheckIn({ s, checkIn, toggleNear, say }) {
  const last = lastVisit(s)
  const [id, setId] = useState(() => lastClubId(s))
  const [picking, setPicking] = useState(false)
  const c = club(id)
  const seen = s.visits.filter((v) => v.club === id).reduce((a, v) => Math.max(a, v.t), 0)
  const recent = [...new Set([...s.visits].sort((a, b) => b.t - a.t).map((v) => v.club))]
  const order = [...recent, ...CLUBS.map((x) => x.id).filter((x) => !recent.includes(x))]
  const enter = (area) => { checkIn(id, area); say(`${area ? area + ': c' : 'C'}hecked in at ${c.name}`) }

  return <>
    <div className="between">
      <div>
        <p>{last?.club === id ? 'Last gym you visited' : seen ? 'You’ve been here before' : 'New club for you'}</p>
        <h1 className="mid">{wrap(c.name)}</h1>
        <p>{seen ? `${day(seen)} at ${time(seen)}` : c.address}</p>
      </div>
      <button className="btn line small" aria-expanded={picking} onClick={() => setPicking(!picking)}>{picking ? 'Close' : 'Change'}</button>
    </div>
    {picking ? (
      <div className="card list" role="group" aria-label="Choose a club">
        {order.map((x) => (
          <button key={x} aria-pressed={x === id} onClick={() => { setId(x); setPicking(false) }}>
            <span><b>{club(x).name}</b><small>{recent.includes(x) ? `Last here ${day(Math.max(...s.visits.filter((v) => v.club === x).map((v) => v.t)))}` : club(x).address}</small></span>
            {x === id && <A.IcoCheck />}
          </button>
        ))}
      </div>
    ) : <>
      <div className="pass">
        <QR text={`SAMPLE-${id}`} />
        <span><b>{s.member.name}</b>Sample code, not valid for entry</span>
      </div>
      <button className="btn gold" onClick={() => enter()}>Check in here</button>
      <div className="two">
        <button className="btn dark" onClick={() => enter('Cryo')}>Cryo check-in</button>
        <button className="btn dark" onClick={() => enter('Recovery')}>Recovery check-in</button>
      </div>
      <div className="amen">
        <span><A.IcoRacquet />Courts</span><span><A.IcoCycle />Cycle class</span><span><A.IcoGroup />Group fitness</span><span><A.IcoPool />Pool and whirlpool</span>
      </div>
      <Switch on={s.nearPrompt} flip={toggleNear}>Open my card when I’m near a club</Switch>
    </>}
  </>
}

// ---------- reserve
const PHOTO = { training, courts, pickleball }
function Reserve({ go }) {
  return <>
    <h1>Reserve</h1>
    {Object.entries(SERVICES).map(([k, v]) => (
      <button key={k} className="wide" onClick={() => go('book-' + k)}><img src={PHOTO[k]} alt="" className={k} /><b>{v.name}</b><small>See times</small></button>
    ))}
  </>
}

function Book({ s, book, go, say, service }) {
  const v = SERVICES[service]
  const [d, setD] = useState(() => startOfDay(new Date()))
  const [where, setWhere] = useState(() => lastClubId(s))
  const [t, setT] = useState(null)
  const slots = v.hours.map((h) => at(d, h)).filter((x) => x > Date.now())
  const mine = (x) => s.bookings.some((b) => b.t === x)
  const pick = (fn) => (x) => { fn(x); setT(null) }
  return <>
    <div className="wide flat"><img src={PHOTO[service]} alt="" className={service} /><b>{v.name}</b><small>{v.length}</small></div>
    <ClubSelect value={where} onChange={pick(setWhere)} />
    <Days value={d} onChange={pick(setD)} />
    {slots.length ? (
      <div className="slots" role="group" aria-label="Time">
        {slots.map((x) => <button key={x} disabled={isFull(where, service, x) || mine(x)} aria-pressed={x === t} onClick={() => setT(x)}>{time(x)}</button>)}
      </div>
    ) : <p>No times left today. Try tomorrow.</p>}
    <button className="btn gold" disabled={!t} onClick={() => { book({ kind: service, name: v.name, club: where, t }); say(`${v.name} booked for ${mid(t)}, ${time(t)}`); go('bookings') }}>
      {t ? `Book ${mid(t)} at ${time(t)}` : 'Pick a time'}
    </button>
  </>
}

function Classes({ s, book, cancel, say, start = 'All' }) {
  const [d, setD] = useState(() => startOfDay(new Date()))
  const [where, setWhere] = useState(() => lastClubId(s))
  const [kind, setKind] = useState(start)
  const list = CLASSES.filter((c) => c.days.includes(d.getDay()) && (kind === 'All' || c.kind === kind))
    .map((c) => ({ ...c, t: at(d, c.hour) })).filter((c) => c.t > Date.now()).sort((a, b) => a.t - b.t)
  return <>
    <h1>{start === 'All' ? 'Classes' : start}</h1>
    <ClubSelect value={where} onChange={setWhere} />
    <Days value={d} onChange={setD} />
    <div className="chips" role="group" aria-label="Type">{KINDS.map((k) => <button key={k} aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}</div>
    {list.length ? <div className="card list">
      {list.map((c) => {
        const b = s.bookings.find((x) => x.t === c.t && x.classId === c.id && x.club === where), full = !b && isFull(where, c.id, c.t)
        return <div key={c.id}><span><b>{c.name}</b><small>{time(c.t)}, {c.length}</small></span>
          <button className={'btn small ' + (b ? 'line' : 'gold')} disabled={full} onClick={() => {
            if (b) { cancel(b.id); say(`${c.name} canceled`) } else { book({ kind: 'class', classId: c.id, name: c.name, club: where, t: c.t }); say(`${c.name} booked for ${mid(c.t)}`) }
          }}>{full ? 'Full' : b ? 'Cancel' : 'Book'}</button></div>
      })}
    </div> : <Empty title="No classes left">Try another day or show all types.</Empty>}
    <p className="note">Sample schedule</p>
  </>
}

// ---------- bookings
function Bookings({ s, cancel, go, say }) {
  const [past, setPast] = useState(false)
  const now = Date.now()
  const list = past ? s.bookings.filter((b) => b.t <= now).sort((a, b) => b.t - a.t) : upcoming(s)
  return <>
    <h1>Bookings</h1>
    <div className="seg" role="group" aria-label="Show">
      <button aria-pressed={!past} onClick={() => setPast(false)}>Upcoming</button>
      <button aria-pressed={past} onClick={() => setPast(true)}>History</button>
    </div>
    {list.length ? <div className="card list">
      {list.map((b) => <div key={b.id}><span><b>{b.name}</b><small>{day(b.t)} at {time(b.t)}</small><small>{club(b.club).name}</small></span>
        {!past && <button className="btn line small" onClick={() => { cancel(b.id); say(`${b.name} canceled`) }}>Cancel</button>}</div>)}
    </div> : <><A.EmptyBar className="bar" /><div><h2>{past ? 'No past sessions' : 'Your bar’s empty'}</h2><p>{past ? 'Sessions you finish will show up here.' : 'Load it up with training, a court or pickleball.'}</p></div></>}
    <button className="btn gold" onClick={() => go('reserve')}>Book a session</button>
  </>
}

// ---------- receipts
function Receipts({ member, joined, say }) {
  const list = useMemo(() => invoices(joined), [joined])
  const [open, setOpen] = useState(list[0]?.key)
  const [saver, setSaver] = useState(undefined) // undefined: still loading, null: not available here
  useEffect(() => { let live = true; getSaver().then((f) => live && setSaver(() => f), () => live && setSaver(null)); return () => { live = false } }, [])

  const download = async (inv) => {
    if (saver === undefined) return say('Getting downloads ready. Try again in a moment.')
    if (!saver) return say('Downloads aren’t available in this view')
    try {
      await saver(fileName(inv), invoicePdf(inv, member).output('blob'))
      say(`${inv.month} invoice ready`)
    } catch (e) {
      if (e?.code === 'declined') return
      say(e?.code === 'rate_limited' ? 'One download at a time. Try again shortly.' : e?.code === 'host_unavailable' ? 'Open this page in a browser to save the PDF' : 'The PDF couldn’t be saved. Try again.')
    }
  }
  if (!list.length) return <Empty title="No receipts yet">Your first invoice will show up here.</Empty>
  return <>
    <div className="card list">
      {list.map((inv) => { const on = open === inv.key; return (
        <section key={inv.key} className="receipt">
          <button aria-expanded={on} onClick={() => setOpen(on ? null : inv.key)}>
            <span><b>{inv.month}</b><small>Paid {longDate(inv.t)}</small></span>
            <span className="amount"><b>{money(inv.amount)}</b><small className="paid">Paid</small></span>
          </button>
          {on && <div>
            <Row k="Invoice">{inv.number}</Row><Row k="For">{PLAN.name}</Row><Row k="Period">{longDate(inv.t)} to {longDate(inv.end)}</Row><Row k="Balance due">{money(0)}</Row>
            <button className="btn gold" onClick={() => download(inv)}><A.IcoDown />Download PDF</button>
          </div>}
        </section>
      ) })}
    </div>
    <p className="note">Sample invoices with a sample price. Not real charges.</p>
  </>
}

// ---------- connected sign-ins
function SignInMethods({ s, link, unlink, say }) {
  const [name, setName] = useState(null)
  const close = useCallback(() => setName(null), [])
  const on = name && s.linked[name]
  return <>
    <section className="card"><h2>Sign-in methods</h2>
      <div className="methods">
        {Object.keys(PROVIDERS).map((p) => (
          <div key={p}><Brand name={p} /><span><b>{p}</b><small>{s.linked[p] ? `Connected ${longDate(s.linked[p])}` : 'Not connected'}</small></span>
            <button className="btn line small" aria-label={`${s.linked[p] ? 'Disconnect' : 'Connect'} ${p}`} onClick={() => setName(p)}>{s.linked[p] ? 'Disconnect' : 'Connect'}</button></div>
        ))}
        <div><A.IcoMail className="brand" /><span><b>Email</b><small>Always available</small></span></div>
      </div>
    </section>
    {name && <Sheet title={`${on ? 'Disconnect' : 'Connect'} ${name}?`} close={close}>
      <p>{on ? `You won’t be able to log in with ${name} until you connect it again. Email still works.`
        : `Log in with ${name} instead of a password. Your membership, bookings and visits stay the same. In the finished app, ${name}’s own sign-in opens here.`}</p>
      <button className="btn gold" autoFocus onClick={() => { on ? unlink(name) : link(name); say(`${name} ${on ? 'disconnected' : 'connected'}`); close() }}>{on ? 'Disconnect' : 'Connect'} {name}</button>
      <button className="btn line" onClick={close}>{on ? 'Keep it' : 'Cancel'}</button>
    </Sheet>}
  </>
}

// ---------- account
const Row = ({ k, children }) => <div className="row"><span>{k}</span><b>{children}</b></div>
function Account({ s, saveMember, link, unlink, go, say }) {
  const TAB = ['Profile', 'Receipts', 'Check-ins', 'Trainings']
  const [tab, setTab] = useState('Profile')
  const [edit, setEdit] = useState(null)
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value })
  const m = s.member, trainings = s.bookings.filter((b) => b.kind === 'training')
  return <>
    <h1>{m.name}</h1>
    <div className="under" role="group" aria-label="Account section">{TAB.map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'Profile' && <>
      <section className="card"><h2>Membership</h2>
        <Row k="Status"><em>Active</em></Row><Row k="Home club">{club(m.homeClub).name}</Row><Row k="Last visit">{club(lastClubId(s)).name}</Row><Row k="Member since">{m.since}</Row>
      </section>
      {edit ? (
        <form className="card form" onSubmit={(e) => { e.preventDefault(); saveMember({ ...edit, name: edit.name.trim() || m.name }); setEdit(null); say('Details saved') }}>
          <h2>Personal</h2>
          <label className="field">Name<input value={edit.name} onChange={set('name')} autoComplete="name" /></label>
          <label className="field">Email<input type="email" value={edit.email} onChange={set('email')} autoComplete="email" /></label>
          <label className="field">Cell<input type="tel" value={edit.phone} onChange={set('phone')} autoComplete="tel" /></label>
          <ClubSelect label="Home club" value={edit.homeClub} onChange={(v) => setEdit({ ...edit, homeClub: v })} />
          <div className="two"><button type="button" className="btn line" onClick={() => setEdit(null)}>Discard</button><button className="btn gold">Save</button></div>
        </form>
      ) : (
        <section className="card"><div className="between"><h2>Personal</h2><button className="text" onClick={() => setEdit({ name: m.name, email: m.email, phone: m.phone, homeClub: m.homeClub })}>Edit</button></div>
          <Row k="Email">{m.email || 'Not added'}</Row><Row k="Cell">{m.phone || 'Not added'}</Row>
        </section>
      )}
      <SignInMethods s={s} link={link} unlink={unlink} say={say} />
      <section className="card"><div className="between"><h2>Billing</h2><button className="text" onClick={() => go('billing')}>Update</button></div></section>
    </>}
    {tab === 'Receipts' && <Receipts member={m} joined={s.joined} say={say} />}
    {tab === 'Check-ins' && <div className="card list">{[...s.visits].sort((a, b) => b.t - a.t).map((v) => <div key={v.id}><span><b>{club(v.club).name}</b><small>{day(v.t)} at {time(v.t)}{v.area ? `, ${v.area}` : ''}</small></span></div>)}</div>}
    {tab === 'Trainings' && (trainings.length ? <div className="card list">{trainings.map((b) => <div key={b.id}><span><b>{day(b.t)} at {time(b.t)}</b><small>{club(b.club).name}</small></span></div>)}</div>
      : <Empty title="No trainings yet">Sessions you book with a trainer show up here.</Empty>)}
  </>
}

// ---------- clubs
function Clubs({ s, toggleFavorite, saveMember, say, only }) {
  const [q, setQ] = useState('')
  const list = CLUBS.filter((c) => (!only || s.favorites.includes(c.id)) && (c.name + c.address).toLowerCase().includes(q.trim().toLowerCase()))
  return <>
    <h1>{only ? 'Favorites' : 'Find club'}</h1>
    {!only && <label className="field">Search<input type="search" placeholder="Name, street or ZIP" value={q} onChange={(e) => setQ(e.target.value)} /></label>}
    {list.length ? <div className="card list">
      {list.map((c) => { const fav = s.favorites.includes(c.id), home = s.member.homeClub === c.id; return (
        <div key={c.id}><span><b>{c.name}</b><small>{c.address}</small>
          {home ? <small className="gold">Home club</small> : <button className="text left" onClick={() => { saveMember({ homeClub: c.id }); say(`${c.name} is now your home club`) }}>Make home club</button>}</span>
          <button className={'icon star' + (fav ? ' on' : '')} aria-label={`Favorite ${c.name}`} aria-pressed={fav} onClick={() => toggleFavorite(c.id)}><A.IcoStar /></button></div>
      ) })}
    </div> : <Empty title={only ? 'No favorites yet' : 'No clubs found'}>{only ? 'Tap the star on any club to keep it here.' : 'Try a street name or ZIP code.'}</Empty>}
  </>
}

// ---------- guest pass
function GuestPass({ s, addPass, say }) {
  const [name, setName] = useState('')
  const p = s.passes[0]
  return <>
    <h1>Guest pass</h1>
    <div className="banner"><img src={guest} alt="Two people training together with a battle rope" /><b>Bring a friend</b></div>
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; addPass(name.trim()); say(`Pass made for ${name.trim()}`); setName('')
      setTimeout(() => document.querySelector('.pass')?.scrollIntoView({ block: 'end' }), 50) }}>
      <label className="field">Guest’s name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <button className="btn gold" disabled={!name.trim()}>Make a pass</button>
    </form>
    {p && <div className="pass"><QR text={`SAMPLE-GUEST-${p.id}`} size={170} /><span><b>{p.guest}</b>Sample pass, not valid for entry</span></div>}
  </>
}

// ---------- menu and the small screens
const GROUPS = [
  ['Train', [['classes', 'Class schedule'], ['book-courts', 'Courts'], ['book-training', 'Personal training'], ['studio-zone', 'Studio Zone']]],
  ['Clubs', [['clubs', 'Find club'], ['favorites', 'Favorites'], ['gallery', 'Gallery']]],
  ['Membership', [['check-in', 'Membership card'], ['account', 'My account'], ['guest-pass', 'VIP guest pass'], ['gift-card', 'Buy gift card']]],
  ['Help and more', [['messages', 'Messages'], ['contact', 'Contact us'], ['social', 'Social'], ['about', 'About'], ['prefs', 'Settings'], ['more', 'More'], ['privacy', 'Privacy choices']]],
]
const Menu = ({ go, signOut }) => <>{GROUPS.map(([t, items]) => (
  <section key={t} className="group"><h2>{t}</h2><div>{items.map(([r, l]) => <button key={r} onClick={() => go(r)}>{l}</button>)}</div></section>
))}
  <button className="btn line" onClick={() => { signOut(); go('home') }}>Sign out</button>
</>

// Shrinks a chosen photo so nine of them fit in browser storage.
const shrink = (file) => new Promise((done, fail) => {
  const img = new Image(), url = URL.createObjectURL(file)
  img.onerror = () => { URL.revokeObjectURL(url); fail() }
  img.onload = () => {
    const k = Math.min(1, 760 / img.width), c = document.createElement('canvas')
    c.width = img.width * k; c.height = img.height * k
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', 0.8))
  }
  img.src = url
})

function ClubPhotos({ s, setClubPhoto, say }) {
  const add = (c) => async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { setClubPhoto(c.id, await shrink(file)); say(`Photo added for ${c.name}`) } catch { say('That file didn’t open. Try a JPG or PNG.') }
  }
  return <>
    <h1>Club photos</h1>
    <p>Add a photo of each storefront. It shows on Home when that was the last club you visited.</p>
    <div className="card list">
      {CLUBS.map((c) => { const p = clubPhoto(c.id, s.clubPhotos); return (
        <div key={c.id}>
          {p.example ? <i className="thumb" /> : <img className="thumb" src={p.src} alt="" />}
          <span><b>{c.name}</b>{s.clubPhotos[c.id] ? <button className="text left" onClick={() => setClubPhoto(c.id)}>Remove</button> : <small>{p.example ? 'No photo yet' : 'Photo included'}</small>}</span>
          <label className="btn line small">{p.example ? 'Add' : 'Replace'}<input type="file" accept="image/*" onChange={add(c)} aria-label={`Photo of ${c.name}`} /></label>
        </div>
      ) })}
    </div>
    <p className="note">Photos stay in this browser.</p>
  </>
}

function Prefs({ s, toggleNear, reset, say, go }) {
  return <>
    <h1>Settings</h1>
    <Switch on={s.nearPrompt} flip={toggleNear}>Open my card when I’m near a club</Switch>
    <section className="card empty"><h2>Club photos</h2><p>Use your own photo of each club’s storefront on Home.</p>
      <button className="btn line" onClick={() => go('club-photos')}>Add club photos</button></section>
    <section className="card empty"><h2>Demo data</h2><p>Puts visits, bookings, details and club photos back to the starting sample.</p>
      <button className="btn line" onClick={() => { reset(); say('Demo data reset') }}>Reset demo data</button></section>
  </>
}

const Info = ({ title, text, link = true }) => <>
  <h1>{title}</h1>
  <p className="body">{text}</p>
  {link && <a className="btn gold" href="https://www.lafitness.com" target="_blank" rel="noreferrer">Open lafitness.com</a>}
</>
const info = (title, text, link) => ({ Screen: Info, back: 'menu', tab: 'menu', props: { title, text, link } })

export const SCREENS = {
  home: { Screen: Home },
  reserve: { Screen: Reserve },
  'check-in': { Screen: CheckIn },
  bookings: { Screen: Bookings },
  account: { Screen: Account },
  menu: { Screen: Menu },
  'book-training': { Screen: Book, tab: 'reserve', back: 'reserve', props: { service: 'training' } },
  'book-courts': { Screen: Book, tab: 'reserve', back: 'reserve', props: { service: 'courts' } },
  'book-pickleball': { Screen: Book, tab: 'reserve', back: 'reserve', props: { service: 'pickleball' } },
  classes: { Screen: Classes, tab: 'reserve', back: 'home' },
  'studio-zone': { Screen: Classes, tab: 'reserve', back: 'home', props: { start: 'Studio Zone' } },
  clubs: { Screen: Clubs, tab: 'home', back: 'home' },
  favorites: { Screen: Clubs, tab: 'home', back: 'home', props: { only: true } },
  'guest-pass': { Screen: GuestPass, tab: 'home', back: 'home' },
  'club-photos': { Screen: ClubPhotos, tab: 'menu', back: 'prefs' },
  prefs: { Screen: Prefs, tab: 'menu', back: 'menu' },
  messages: info('Messages', 'No messages. Notes from your club will land here.', false),
  about: info('About', 'An unofficial redesign concept, not made or endorsed by LA Fitness. Clubs are real. Photos: Vitaly Gariev, Geert Pieters and eedgar ivann (Unsplash), SHVETS production (Pexels), Mike Mozart (Flickr, CC BY 2.0, cropped and color-graded). Visits, schedules, open times and codes are samples, and your changes stay on this device.', false),
  billing: { ...info('Billing', 'This demo never asks for card details. Update your card in the official app or on the LA Fitness site.'), tab: 'account', back: 'account' },
  'gift-card': info('Gift cards', 'This demo doesn’t take payments. Gift cards are sold on the LA Fitness site.'),
  gallery: info('Gallery', 'Club photos aren’t part of this demo. You can see them on the LA Fitness site.'),
  contact: info('Contact us', 'For help with your real membership, reach the club through the LA Fitness site.'),
  social: info('Social', 'Social links aren’t part of this demo. Find them on the LA Fitness site.'),
  more: info('More', 'News, careers and club policies are on the LA Fitness site.'),
  privacy: info('Privacy choices', 'Anything you enter in this demo is saved only in this browser. For your real membership data, use the LA Fitness site.'),
}
