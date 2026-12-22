import { useEffect, useRef, useState } from 'react'
import { useStore } from './store.js'
import { SCREENS } from './screens.jsx'
import * as A from './art.jsx'
import { Auth, Splash } from './auth.jsx'
import logo from './assets/logo.png'

const TABS = [
  ['home', 'Home', A.IcoHome], ['reserve', 'Reserve', A.IcoReserve], ['check-in', 'Check in', A.IcoCode],
  ['bookings', 'Bookings', A.IcoCal], ['account', 'Account', A.IcoUser],
]
const read = () => { const h = location.hash.slice(1); return SCREENS[h] ? h : 'home' }

export default function App() {
  const store = useStore()
  const [route, setRoute] = useState(read)
  const [toast, setToast] = useState('')
  const [splash, setSplash] = useState(true)
  const main = useRef(null)

  useEffect(() => {
    const f = () => setRoute(read())
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => { main.current?.scrollTo(0, 0) }, [route])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(id)
  }, [toast])

  const go = (r) => { location.hash = r; setRoute(r) }
  const { Screen, tab, back, props } = SCREENS[route]
  const inMenu = route === 'menu'

  const intro = splash && <Splash done={() => setSplash(false)} />
  if (!store.s.session) return <div className="phone"><Auth {...store} go={go} />{intro}</div>

  return (
    <div className="phone">
      <header>
        {inMenu ? <button className="icon" aria-label="Close menu" onClick={() => go('home')}><A.IcoClose /></button>
          : back ? <button className="icon" aria-label="Back" onClick={() => go(back)}><A.IcoBack /></button>
          : <button className="icon" aria-label="Menu" onClick={() => go('menu')}><A.IcoMenu /></button>}
        <img src={logo} alt="LA Fitness" />
        <button className="icon" aria-label="Messages" onClick={() => go('messages')}><A.IcoMail /></button>
      </header>
      <main ref={main} key={route}><Screen {...store} {...props} go={go} say={setToast} /></main>
      <div className="toast" role="status">{toast && <span><A.IcoCheck width="20" height="20" />{toast}</span>}</div>
      <nav className="tabs" aria-label="Main">
        {TABS.map(([r, label, Icon]) => (
          <button key={r} aria-label={label} aria-current={(tab ?? route) === r ? 'page' : undefined} className={r === 'check-in' ? 'scan' : ''} onClick={() => go(r)}>
            {r === 'check-in' ? <b><Icon /></b> : <><Icon />{label}</>}
          </button>
        ))}
      </nav>
      {intro}
    </div>
  )
}
