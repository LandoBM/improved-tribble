import { useMemo, useState } from 'react'
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import * as A from './art'
import { CLASSES, CLUBS, KINDS, PLAN, SERVICES, at, club, clubPhoto, day, invoices, isFull, longDate, mid, money, startOfDay, time } from './data'
import { photoUri, pickClubPhoto, removePhoto, shareInvoice } from './files'
import { lastClubId, lastVisit } from './store'
import { C, F } from './theme'
import { Between, Brand, Button, Card, ClubSelect, Days, Empty, Fade, Field, Grid, IconButton, Item, List, PROVIDERS, Pass, Photo, Row, Segments, Sheet, Switch, T, TextButton } from './ui'

const first = (s) => s.member.name.trim().split(/\s+/)[0] || 'friend'
const upcoming = (s) => s.bookings.filter((b) => b.t > Date.now()).sort((a, b) => a.t - b.t)
const dim = ({ pressed }) => pressed && { opacity: 0.8, transform: [{ scale: 0.985 }] }

// ---------- home
const TILES = [
  ['classes', 'Class schedule', require('../src/assets/tile-classes.jpg')], ['book-pickleball', 'Pickleball', require('../src/assets/tile-pickleball.jpg')],
  ['book-training', 'Personal training', require('../src/assets/tile-training.jpg')], ['studio-zone', 'Studio Zone', require('../src/assets/tile-studio.jpg')],
]
function Home({ s, go }) {
  const next = upcoming(s)[0], last = lastVisit(s), id = lastClubId(s)
  const photo = clubPhoto(id, photoUri(s.clubPhotos[id]))
  return <>
    <View style={{ gap: 2 }}>
      <T v="h1">Let’s lift, {first(s)}</T>
      <T v="p">{next ? `Next up: ${next.name}, ${mid(next.t)} at ${time(next.t)}` : 'Nothing booked yet. The floor’s open.'}</T>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`Check in at ${club(id).name}`} onPress={() => go('check-in')} style={(st) => [S.hero, dim(st)]}>
      <Photo src={photo.src} focus={['50%', '20%']} />
      <Fade strength={0.94} start={0.14} />
      {photo.example && <View style={S.tag}><T v="note" color={C.ink}>Example storefront</T></View>}
      <View style={{ flex: 1 }}>
        <T v="p" color={C.pale}>{last ? `Last visit ${mid(last.t)}` : 'Your home club'}</T>
        <T v="h2" style={{ fontSize: 25 }}>{club(id).name.replace('/', '/\u200b')}</T>
      </View>
      <View style={S.heroBtn}><T style={{ fontFamily: F.semi, color: C.bg }}>Check in</T></View>
    </Pressable>
    <Grid columns={2}>
      {TILES.map(([route, label, src]) => (
        <Pressable key={route} accessibilityRole="button" onPress={() => go(route)} style={(st) => [S.tile, dim(st)]}>
          <Photo src={src} focus={['50%', '25%']} /><Fade /><T v="h3" style={S.tileText}>{label}</T>
        </Pressable>
      ))}
    </Grid>
    <Grid columns={3}>
      {[['clubs', 'Find club'], ['guest-pass', 'Guest pass'], ['favorites', 'Favorites']].map(([r, l]) => <Button key={r} small kind="line" title={l} style={{ paddingHorizontal: 4 }} onPress={() => go(r)} />)}
    </Grid>
  </>
}

// ---------- check in: opens on the last club visited, not the home club
const AMENITIES = [[A.IcoRacquet, 'Courts'], [A.IcoCycle, 'Cycle class'], [A.IcoGroup, 'Group fitness'], [A.IcoPool, 'Pool and whirlpool']]
function CheckIn({ s, checkIn, toggleNear, say }) {
  const [id, setId] = useState(() => lastClubId(s))
  const [picking, setPicking] = useState(false)
  const c = club(id)
  const seenAt = (x) => s.visits.filter((v) => v.club === x).reduce((a, v) => Math.max(a, v.t), 0)
  const seen = seenAt(id)
  const recent = [...new Set([...s.visits].sort((a, b) => b.t - a.t).map((v) => v.club))]
  const order = [...recent, ...CLUBS.map((x) => x.id).filter((x) => !recent.includes(x))]
  const enter = (area) => { checkIn(id, area); say(`${area ? area + ': c' : 'C'}hecked in at ${c.name}`) }
  return <>
    <Between>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="p">{lastVisit(s)?.club === id ? 'Last gym you visited' : seen ? 'You’ve been here before' : 'New club for you'}</T>
        <T v="h1" style={{ fontSize: 28, lineHeight: 30 }}>{c.name.replace('/', '/\u200b')}</T>
        <T v="p">{seen ? `${day(seen)} at ${time(seen)}` : c.address}</T>
      </View>
      <Button small kind="line" title={picking ? 'Close' : 'Change'} onPress={() => setPicking(!picking)} />
    </Between>
    {picking ? (
      <List>
        {order.map((x) => <Item key={x} title={club(x).name} lines={[seenAt(x) ? `Last here ${mid(seenAt(x))}` : club(x).address]} accessibilityState={{ selected: x === id }}
          right={x === id && <A.IcoCheck color={C.gold} />} onPress={() => { setId(x); setPicking(false) }} />)}
      </List>
    ) : <>
      <Pass code={`SAMPLE-${id}`} name={s.member.name} note="Sample code, not valid for entry" />
      <Button title="Check in here" onPress={() => enter()} />
      <Grid columns={2}>
        <Button kind="dark" title="Cryo check-in" onPress={() => enter('Cryo')} />
        <Button kind="dark" title="Recovery check-in" onPress={() => enter('Recovery')} />
      </Grid>
      <Grid columns={4} gap={6}>
        {AMENITIES.map(([Icon, label]) => <View key={label} style={{ alignItems: 'center', gap: 6 }}><Icon /><T v="note" color={C.pale} style={{ textAlign: 'center' }}>{label}</T></View>)}
      </Grid>
      <Switch on={s.nearPrompt} flip={toggleNear} label="Open my card when I’m near a club" />
    </>}
  </>
}

// ---------- reserve
const PHOTO = {
  training: [require('../src/assets/training.jpg'), ['60%', '62%']],
  courts: [require('../src/assets/courts.jpg'), ['60%', '20%']],
  pickleball: [require('../src/assets/pickleball.jpg'), ['60%', '30%']],
}
const Wide = ({ service, note }) => <>
  <Photo src={PHOTO[service][0]} focus={PHOTO[service][1]} /><Fade from="left" strength={0.72} reach={0.55} />
  <T v="h2" style={S.wideTitle}>{SERVICES[service].name}</T><View style={S.wideNote}><T v="p" color={C.bg} style={{ fontFamily: F.semi }}>{note}</T></View>
</>
const Reserve = ({ go }) => <>
  <T v="h1">Reserve</T>
  {Object.keys(SERVICES).map((k) => <Pressable key={k} accessibilityRole="button" accessibilityLabel={`${SERVICES[k].name}, see times`} onPress={() => go('book-' + k)} style={(st) => [S.wide, dim(st)]}><Wide service={k} note="See times" /></Pressable>)}
</>

function Book({ s, book, go, say, service }) {
  const v = SERVICES[service]
  const [d, setD] = useState(() => startOfDay(new Date()))
  const [where, setWhere] = useState(() => lastClubId(s))
  const [t, setT] = useState(null)
  const slots = v.hours.map((h) => at(d, h)).filter((x) => x > Date.now())
  const taken = (x) => isFull(where, service, x) || s.bookings.some((b) => b.t === x)
  const pick = (fn) => (x) => { fn(x); setT(null) }
  return <>
    <View style={S.wide}><Wide service={service} note={v.length} /></View>
    <ClubSelect value={where} onChange={pick(setWhere)} />
    <Days value={d} onChange={pick(setD)} />
    {slots.length ? (
      <Grid columns={3} gap={8}>
        {slots.map((x) => { const off = taken(x), on = x === t; return (
          <Pressable key={x} disabled={off} accessibilityRole="button" accessibilityState={{ disabled: off, selected: on }} onPress={() => setT(x)} style={[S.slot, on && { backgroundColor: C.gold }, off && { backgroundColor: 'transparent' }]}>
            <T style={[{ fontFamily: F.medium, color: on ? C.bg : C.ink }, off && { color: '#85878d', textDecorationLine: 'line-through' }]}>{time(x)}</T>
          </Pressable>
        ) })}
      </Grid>
    ) : <T v="p">No times left today. Try tomorrow.</T>}
    <Button disabled={!t} title={t ? `Book ${mid(t)} at ${time(t)}` : 'Pick a time'}
      onPress={() => { book({ kind: service, name: v.name, club: where, t }); say(`${v.name} booked for ${mid(t)}, ${time(t)}`); go('bookings') }} />
  </>
}

function Classes({ s, book, cancel, say, start = 'All' }) {
  const [d, setD] = useState(() => startOfDay(new Date()))
  const [where, setWhere] = useState(() => lastClubId(s))
  const [kind, setKind] = useState(start)
  const list = CLASSES.filter((c) => c.days.includes(d.getDay()) && (kind === 'All' || c.kind === kind))
    .map((c) => ({ ...c, t: at(d, c.hour) })).filter((c) => c.t > Date.now()).sort((a, b) => a.t - b.t)
  return <>
    <T v="h1">{start === 'All' ? 'Classes' : start}</T>
    <ClubSelect value={where} onChange={setWhere} />
    <Days value={d} onChange={setD} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
      {KINDS.map((k) => <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: k === kind }} onPress={() => setKind(k)} style={[S.chip, k === kind && { backgroundColor: C.gold }]}>
        <T style={{ fontSize: 15, fontFamily: F.medium, color: k === kind ? C.bg : C.ink }}>{k}</T></Pressable>)}
    </ScrollView>
    {list.length ? (
      <List>
        {list.map((c) => {
          const b = s.bookings.find((x) => x.t === c.t && x.classId === c.id && x.club === where), full = !b && isFull(where, c.id, c.t)
          return <Item key={c.id} title={c.name} lines={[`${time(c.t)}, ${c.length}`]} right={
            <Button small kind={b ? 'line' : 'gold'} disabled={full} title={full ? 'Full' : b ? 'Cancel' : 'Book'} onPress={() => {
              if (b) { cancel(b.id); say(`${c.name} canceled`) } else { book({ kind: 'class', classId: c.id, name: c.name, club: where, t: c.t }); say(`${c.name} booked for ${mid(c.t)}`) }
            }} />} />
        })}
      </List>
    ) : <Empty title="No classes left">Try another day or show all types.</Empty>}
    <T v="note">Sample schedule</T>
  </>
}

// ---------- bookings
function Bookings({ s, cancel, go, say }) {
  const [tab, setTab] = useState('next')
  const past = tab === 'past', now = Date.now()
  const list = past ? s.bookings.filter((b) => b.t <= now).sort((a, b) => b.t - a.t) : upcoming(s)
  return <>
    <T v="h1">Bookings</T>
    <Segments value={tab} options={[['next', 'Upcoming'], ['past', 'History']]} onChange={setTab} />
    {list.length ? (
      <List>
        {list.map((b) => <Item key={b.id} title={b.name} lines={[`${day(b.t)} at ${time(b.t)}`, club(b.club).name]}
          right={!past && <Button small kind="line" title="Cancel" onPress={() => { cancel(b.id); say(`${b.name} canceled`) }} />} />)}
      </List>
    ) : <>
      <View style={{ marginHorizontal: -20, aspectRatio: 390 / 250 }}><A.EmptyBar width="100%" height="100%" /></View>
      <View style={{ gap: 4 }}><T v="h2">{past ? 'No past sessions' : 'Your bar’s empty'}</T><T v="p">{past ? 'Sessions you finish will show up here.' : 'Load it up with training, a court or pickleball.'}</T></View>
    </>}
    <Button title="Book a session" onPress={() => go('reserve')} />
  </>
}

// ---------- receipts
function Receipts({ member, joined, say }) {
  const list = useMemo(() => invoices(joined), [joined])
  const [open, setOpen] = useState(list[0]?.key)
  const [busy, setBusy] = useState(false)
  const download = async (inv) => {
    setBusy(true)
    try { await shareInvoice(inv, member) } catch { say('The PDF couldn’t be made. Try again.') } finally { setBusy(false) }
  }
  if (!list.length) return <Empty title="No receipts yet">Your first invoice will show up here.</Empty>
  return <>
    <List>
      {list.map((inv) => { const on = open === inv.key; return (
        <View key={inv.key}>
          <Item title={inv.month} lines={[`Paid ${longDate(inv.t)}`]} accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? null : inv.key)}
            right={<View style={{ alignItems: 'flex-end' }}><T v="strong">{money(inv.amount)}</T><T v="p" color={C.green} style={{ fontFamily: F.semi }}>Paid</T></View>} />
          {on && <View style={{ paddingBottom: 16 }}>
            <Row k="Invoice">{inv.number}</Row><Row k="For">{PLAN.name}</Row><Row k="Period">{longDate(inv.t)} to {longDate(inv.end)}</Row><Row k="Balance due" end>{money(0)}</Row>
            <Button style={{ marginTop: 10 }} disabled={busy} title={busy ? 'Making PDF' : 'Download PDF'} icon={(ink) => <A.IcoDown color={ink} />} onPress={() => download(inv)} />
          </View>}
        </View>
      ) })}
    </List>
    <T v="note">Sample invoices with a sample price. Not real charges.</T>
  </>
}

// ---------- connected sign-ins
function SignInMethods({ s, link, unlink, say }) {
  const [name, setName] = useState(null)
  const close = () => setName(null)
  const on = name && s.linked[name]
  return (
    <Card>
      <T v="h3">Sign-in methods</T>
      {PROVIDERS.map((p) => (
        <View key={p} style={S.ruled}><Item title={p} left={<Brand name={p} />} lines={[s.linked[p] ? `Connected ${longDate(s.linked[p])}` : 'Not connected']}
          right={<Button small kind="line" title={s.linked[p] ? 'Disconnect' : 'Connect'} accessibilityLabel={`${s.linked[p] ? 'Disconnect' : 'Connect'} ${p}`} onPress={() => setName(p)} />} /></View>
      ))}
      <Item title="Email" lines={['Always available']} left={<A.IcoMail color={C.ink} />} />
      <Sheet open={name} close={close} title={`${on ? 'Disconnect' : 'Connect'} ${name}?`}>
        <T>{on ? `You won’t be able to log in with ${name} until you connect it again. Email still works.`
          : `Log in with ${name} instead of a password. Your membership, bookings and visits stay the same. In the finished app, ${name}’s own sign-in opens here.`}</T>
        <Button title={`${on ? 'Disconnect' : 'Connect'} ${name}`} onPress={() => { if (on) unlink(name); else link(name); say(`${name} ${on ? 'disconnected' : 'connected'}`); close() }} />
        <Button kind="line" title={on ? 'Keep it' : 'Cancel'} onPress={close} />
      </Sheet>
    </Card>
  )
}

// ---------- account
function Account({ s, saveMember, link, unlink, go, say }) {
  const [tab, setTab] = useState('Profile')
  const [edit, setEdit] = useState(null)
  const set = (k) => (v) => setEdit((e) => ({ ...e, [k]: v }))
  const m = s.member, trainings = s.bookings.filter((b) => b.kind === 'training')
  return <>
    <T v="h1">{m.name}</T>
    <View style={S.tabs}>
      {['Profile', 'Receipts', 'Check-ins', 'Trainings'].map((t) => <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: t === tab }} onPress={() => setTab(t)} style={[S.tab, t === tab && { borderBottomColor: C.gold }]}>
        <T style={{ fontFamily: F.semi, color: t === tab ? C.ink : C.soft }}>{t}</T></Pressable>)}
    </View>
    {tab === 'Profile' && <>
      <Card><T v="h3">Membership</T>
        <Row k="Status" color={C.green}>Active</Row><Row k="Home club">{club(m.homeClub).name}</Row><Row k="Last visit">{club(lastClubId(s)).name}</Row><Row k="Member since" end>{m.since}</Row>
      </Card>
      {edit ? (
        <Card style={{ gap: 14 }}><T v="h3">Personal</T>
          <Field label="Name" value={edit.name} onChangeText={set('name')} autoComplete="name" />
          <Field label="Email" value={edit.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
          <Field label="Cell" value={edit.phone} onChangeText={set('phone')} keyboardType="phone-pad" autoComplete="tel" />
          <ClubSelect label="Home club" value={edit.homeClub} onChange={set('homeClub')} />
          <Grid columns={2}><Button kind="line" title="Discard" onPress={() => setEdit(null)} /><Button title="Save" onPress={() => { saveMember({ ...edit, name: edit.name.trim() || m.name }); setEdit(null); say('Details saved') }} /></Grid>
        </Card>
      ) : (
        <Card><Between><T v="h3">Personal</T><TextButton title="Edit" onPress={() => setEdit({ name: m.name, email: m.email, phone: m.phone, homeClub: m.homeClub })} /></Between>
          <Row k="Email">{m.email || 'Not added'}</Row><Row k="Cell" end>{m.phone || 'Not added'}</Row></Card>
      )}
      <SignInMethods s={s} link={link} unlink={unlink} say={say} />
      <Card style={{ paddingVertical: 10 }}><Between><T v="h3">Billing</T><TextButton title="Update" onPress={() => go('billing')} /></Between></Card>
    </>}
    {tab === 'Receipts' && <Receipts member={m} joined={s.joined} say={say} />}
    {tab === 'Check-ins' && (s.visits.length ? <List>{[...s.visits].sort((a, b) => b.t - a.t).map((v) => <Item key={v.id} title={club(v.club).name} lines={[`${day(v.t)} at ${time(v.t)}${v.area ? `, ${v.area}` : ''}`]} />)}</List>
      : <Empty title="No check-ins yet">Your visits will show up here.</Empty>)}
    {tab === 'Trainings' && (trainings.length ? <List>{trainings.map((b) => <Item key={b.id} title={`${day(b.t)} at ${time(b.t)}`} lines={[club(b.club).name]} />)}</List>
      : <Empty title="No trainings yet">Sessions you book with a trainer show up here.</Empty>)}
  </>
}

// ---------- clubs
function Clubs({ s, toggleFavorite, saveMember, say, only }) {
  const [q, setQ] = useState('')
  const list = CLUBS.filter((c) => (!only || s.favorites.includes(c.id)) && (c.name + c.address).toLowerCase().includes(q.trim().toLowerCase()))
  return <>
    <T v="h1">{only ? 'Favorites' : 'Find club'}</T>
    {!only && <Field label="Search" placeholder="Name, street or ZIP" value={q} onChangeText={setQ} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" />}
    {list.length ? (
      <List>
        {list.map((c) => { const fav = s.favorites.includes(c.id), home = s.member.homeClub === c.id; return (
          <Item key={c.id} title={c.name} lines={[c.address]} right={
            <IconButton label={`Favorite ${c.name}`} accessibilityState={{ selected: fav }} style={{ marginRight: -10 }} onPress={() => toggleFavorite(c.id)}><A.IcoStar color={fav ? C.gold : C.soft} fill={fav ? C.gold : 'none'} /></IconButton>}>
            {home ? <T v="p" color={C.gold} style={{ fontFamily: F.semi, marginTop: 2 }}>Home club</T> : <TextButton title="Make home club" onPress={() => { saveMember({ homeClub: c.id }); say(`${c.name} is now your home club`) }} />}
          </Item>
        ) })}
      </List>
    ) : <Empty title={only ? 'No favorites yet' : 'No clubs found'}>{only ? 'Tap the star on any club to keep it here.' : 'Try a street name or ZIP code.'}</Empty>}
  </>
}

// ---------- guest pass
function GuestPass({ s, addPass, say, toEnd }) {
  const [name, setName] = useState('')
  const p = s.passes[0]
  const make = () => { const n = name.trim(); if (!n) return; addPass(n); say(`Pass made for ${n}`); setName(''); toEnd() }
  return <>
    <T v="h1">Guest pass</T>
    <View style={S.banner}><Photo src={require('../src/assets/guest.jpg')} accessibilityLabel="Two people training together with a battle rope" /><Fade strength={0.8} reach={0.5} /><T v="h2" style={S.bannerText}>Bring a friend</T></View>
    <Field label="Guest’s name" value={name} onChangeText={setName} returnKeyType="done" onSubmitEditing={make} />
    <Button title="Make a pass" disabled={!name.trim()} onPress={make} />
    {p && <Pass code={`SAMPLE-GUEST-${p.id}`} size={170} name={p.guest} note="Sample pass, not valid for entry" />}
  </>
}

// ---------- menu and the small screens
const GROUPS = [
  ['Train', [['classes', 'Class schedule'], ['book-courts', 'Courts'], ['book-training', 'Personal training'], ['studio-zone', 'Studio Zone']]],
  ['Clubs', [['clubs', 'Find club'], ['favorites', 'Favorites'], ['gallery', 'Gallery']]],
  ['Membership', [['check-in', 'Membership card'], ['account', 'My account'], ['guest-pass', 'VIP guest pass'], ['gift-card', 'Buy gift card']]],
  ['Help and more', [['messages', 'Messages'], ['contact', 'Contact us'], ['social', 'Social'], ['about', 'About'], ['prefs', 'Settings'], ['more', 'More'], ['privacy', 'Privacy choices']]],
]
const Menu = ({ go, signOut }) => <>
  {GROUPS.map(([t, items]) => (
    <View key={t}>
      <T v="p" color={C.gold} style={{ fontFamily: F.semi }}>{t}</T>
      <Grid columns={2} gap={0}>{items.map(([r, l]) => <Pressable key={r} accessibilityRole="button" onPress={() => go(r)} style={(st) => [{ minHeight: 44, justifyContent: 'center' }, dim(st)]}><T style={{ fontFamily: F.medium, color: C.ink }}>{l}</T></Pressable>)}</Grid>
    </View>
  ))}
  <Button kind="line" title="Sign out" onPress={() => { signOut(); go('home') }} />
</>

function ClubPhotos({ s, setClubPhoto, say }) {
  const add = async (c) => {
    try {
      const name = await pickClubPhoto(c.id)
      if (!name) return
      removePhoto(s.clubPhotos[c.id]); setClubPhoto(c.id, name); say(`Photo added for ${c.name}`)
    } catch { say('That photo didn’t open. Try another one.') }
  }
  return <>
    <T v="h1">Club photos</T>
    <T v="p">Add a photo of each storefront. It shows on Home when that was the last club you visited.</T>
    <List>
      {CLUBS.map((c) => { const mine = s.clubPhotos[c.id], p = clubPhoto(c.id, photoUri(mine)); return (
        <Item key={c.id} title={c.name} lines={[!mine && (p.example ? 'No photo yet' : 'Photo included')]} left={<View style={S.thumb}>{!p.example && <Photo src={p.src} />}</View>}
          right={<Button small kind="line" title={p.example ? 'Add' : 'Replace'} accessibilityLabel={`${p.example ? 'Add' : 'Replace'} photo of ${c.name}`} onPress={() => add(c)} />}>
          {mine && <TextButton title="Remove" onPress={() => { removePhoto(mine); setClubPhoto(c.id) }} />}
        </Item>
      ) })}
    </List>
    <T v="note">Photos stay on this phone.</T>
  </>
}

const Prefs = ({ s, toggleNear, reset, say, go }) => <>
  <T v="h1">Settings</T>
  <Switch on={s.nearPrompt} flip={toggleNear} label="Open my card when I’m near a club" />
  <Card style={{ gap: 8 }}><T v="h3">Club photos</T><T v="p">Use your own photo of each club’s storefront on Home.</T><Button kind="line" title="Add club photos" onPress={() => go('club-photos')} /></Card>
  <Card style={{ gap: 8 }}><T v="h3">Demo data</T><T v="p">Puts visits, bookings, details and club photos back to the starting sample.</T>
    <Button kind="line" title="Reset demo data" onPress={() => { Object.values(s.clubPhotos).forEach(removePhoto); reset(); say('Demo data reset') }} /></Card>
</>

const Info = ({ title, text, link = true, say }) => <>
  <T v="h1">{title}</T><T>{text}</T>
  {link && <Button title="Open lafitness.com" onPress={() => Linking.openURL('https://www.lafitness.com').catch(() => say('The browser didn’t open'))} />}
</>

const S = StyleSheet.create({
  hero: { height: 212, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000', paddingHorizontal: 18, paddingVertical: 16, flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  heroBtn: { height: 52, paddingHorizontal: 18, borderRadius: 14, backgroundColor: C.gold, justifyContent: 'center' },
  tag: { position: 'absolute', right: 12, top: 12, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8, backgroundColor: 'rgba(0,0,0,.72)' },
  tile: { height: 124, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' }, tileText: { position: 'absolute', left: 14, right: 10, bottom: 11, fontSize: 19, lineHeight: 22 },
  wide: { height: 186, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000' }, wideTitle: { position: 'absolute', left: 18, top: 16, width: 120, fontSize: 22, lineHeight: 24 },
  wideNote: { position: 'absolute', left: 18, bottom: 14, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: C.gold },
  slot: { height: 48, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  chip: { height: 44, paddingHorizontal: 16, borderRadius: 12, backgroundColor: C.card, justifyContent: 'center' },
  ruled: { borderBottomWidth: 1, borderBottomColor: C.rule },
  tabs: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.rule }, tab: { height: 44, paddingHorizontal: 4, justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  banner: { height: 200, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000' }, bannerText: { position: 'absolute', left: 18, bottom: 14, fontSize: 24 },
  thumb: { width: 56, height: 44, borderRadius: 8, overflow: 'hidden', backgroundColor: C.lift },
})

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
  privacy: info('Privacy choices', 'Anything you enter in this demo is saved only on this phone. For your real membership data, use the LA Fitness site.'),
}
