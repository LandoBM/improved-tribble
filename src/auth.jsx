import { useCallback, useEffect, useRef, useState } from 'react'
import { IcoBack, IcoCheck } from './art.jsx'
import { Brand, Sheet } from './linking.jsx'
import { ClubSelect } from './screens.jsx'
import logo from './assets/logo.png'
import gold from './assets/logo-gold.png'
import white from './assets/logo-white.png'
import text from './assets/logo-text.png'
import photo from './assets/welcome.jpg'

// Plays once each time the app opens: the swoosh sweeps in, the name follows,
// then the logo shrinks into its place in the header. Tap to skip.
export function Splash({ done }) {
  const mark = useRef(null)
  const [target, setTarget] = useState({})
  useEffect(() => {
    const quick = matchMedia('(prefers-reduced-motion: reduce)').matches
    const to = document.querySelector('header img').getBoundingClientRect()
    const from = mark.current.getBoundingClientRect()
    setTarget({
      '--dx': `${to.left + to.width / 2 - from.left - from.width / 2}px`,
      '--dy': `${to.top + to.height / 2 - from.top - from.height / 2}px`,
      '--k': to.width / from.width,
    })
    const id = setTimeout(done, quick ? 500 : 2400)
    return () => clearTimeout(id)
  }, [])
  return (
    <div className="splash" onClick={done}>
      <div className="mark" ref={mark} role="img" aria-label="LA Fitness" style={{ ...target, '--logo': `url(${logo})` }}>
        <img className="gold" src={gold} alt="" /><img className="white" src={white} alt="" /><img className="text" src={text} alt="" /><i />
      </div>
    </div>
  )
}

export function Auth({ s, signIn, signUp, link, go }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState(false)
  const [provider, setProvider] = useState(null) // the sheet that is open
  const [verify, setVerify] = useState(false)
  const [joinWith, setJoinWith] = useState(null) // provider used to start a sign up
  const [form, setForm] = useState({ name: '', email: '', homeClub: 'ptc' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const joining = mode === 'signup'
  const enter = (fn) => { go('home'); fn() }

  const open = (name) => { setVerify(false); setProvider(name) }
  const close = useCallback(() => setProvider(null), [])
  const startSignUp = () => { setMode('signup'); setJoinWith(provider); setEmail(true); close() }
  const leaveForm = () => { setEmail(false); setJoinWith(null) }

  const submit = (e) => {
    e.preventDefault()
    enter(() => joining ? signUp({ name: form.name.trim(), email: form.email.trim(), homeClub: form.homeClub }, joinWith) : signIn())
  }
  return <>
    <div className="auth" inert={provider ? true : undefined}>
      <img className="photo" src={photo} alt="" /><div className="fade" />
      <header>
        {email && <button className="icon back" aria-label="Back" onClick={leaveForm}><IcoBack /></button>}
        <img src={logo} alt="LA Fitness" />
      </header>
      <div className="panel">
        <h1>{joining ? 'Join the club' : 'Welcome back'}</h1>
        {!email && <p>{joining ? 'Set up your membership in the app and train at any club.' : 'Check in, book a court and find your next class.'}</p>}
        <div className="seg" role="group" aria-label="Log in or sign up">
          <button aria-pressed={!joining} onClick={() => { setMode('login'); setJoinWith(null) }}>Log in</button>
          <button aria-pressed={joining} onClick={() => setMode('signup')}>Sign up</button>
        </div>
        {email ? (
          <form className="form" onSubmit={submit}>
            {joining && <label className="field">Name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>}
            <label className="field">Email{joining ? '' : ' (optional in this demo)'}<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            {joining && <ClubSelect label="Home club" value={form.homeClub} onChange={(homeClub) => setForm({ ...form, homeClub })} />}
            {joinWith ? <p className="linked"><Brand name={joinWith} />{joinWith} will be connected<IcoCheck width="20" height="20" /></p>
              : <label className="field">Password<input disabled placeholder="Not needed in this demo" /></label>}
            <button className="btn gold">{joining ? 'Create account' : 'Log in'}</button>
          </form>
        ) : <>
          <button className="btn white" onClick={() => open('Apple')}><Brand name="Apple" />Continue with Apple</button>
          <button className="btn white" onClick={() => open('Google')}><Brand name="Google" />Continue with Google</button>
          <div className="or">or</div>
          <button className="btn line" onClick={() => setEmail(true)}>{joining ? 'Sign up with email' : 'Log in with email'}</button>
        </>}
        <p className="note">Unofficial concept with a demo sign-in. No password needed.</p>
      </div>
    </div>
    {provider && (joining ? (
      <Sheet title={`Sign up with ${provider}`} close={close}>
        <p>In the finished app, {provider}’s own sign-in opens here. Next, add your name and home club.</p>
        <button className="btn gold" autoFocus onClick={startSignUp}>Continue</button>
        <button className="btn line" onClick={close}>Cancel</button>
      </Sheet>
    ) : s.linked[provider] ? (
      <Sheet title={`Continue with ${provider}`} close={close}>
        <p>{provider} is connected to {s.member.name}’s membership. In the finished app, {provider}’s own sign-in opens here.</p>
        <button className="btn gold" autoFocus onClick={() => enter(signIn)}>Continue as {s.member.name.split(' ')[0]}</button>
        <button className="btn line" onClick={close}>Cancel</button>
      </Sheet>
    ) : verify ? (
      <Sheet title="Confirm it’s you" close={close}>
        <p>In the finished app, a one-time code goes to the email or phone on your membership. This demo skips it and connects {s.member.name}’s membership.</p>
        <button className="btn gold" autoFocus onClick={() => enter(() => { link(provider); signIn() })}>Connect {provider} and log in</button>
        <button className="btn line" onClick={() => setVerify(false)}>Back</button>
      </Sheet>
    ) : (
      <Sheet title={`${provider} isn’t connected yet`} close={close}>
        <p>Already a member? Connect {provider} to your membership once, then use it every time you log in.</p>
        <button className="btn gold" autoFocus onClick={() => setVerify(true)}>I’m a member, connect it</button>
        <button className="btn line" onClick={startSignUp}>I’m new, sign me up</button>
        <button className="text mid" onClick={close}>Cancel</button>
      </Sheet>
    ))}
  </>
}
