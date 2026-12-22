import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { IcoBack, IcoCheck } from './art'
import { HEADER_H, Logo } from './splash'
import { C, F } from './theme'
import { Brand, Button, ClubSelect, Field, IconButton, Photo, PROVIDERS, Segments, Sheet, T, TextButton } from './ui'

export function Auth({ s, signIn, signUp, link, go }) {
  const { top, bottom } = useSafeAreaInsets()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState(false)
  const [provider, setProvider] = useState(null) // the sheet that is open
  const [verify, setVerify] = useState(false)
  const [joinWith, setJoinWith] = useState(null) // provider used to start a sign up
  const [form, setForm] = useState({ name: '', email: '', homeClub: 'ptc' })
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const joining = mode === 'signup'
  const enter = (fn) => { setProvider(null); go('home'); fn() }
  const close = () => setProvider(null)
  const startSignUp = () => { setMode('signup'); setJoinWith(provider); setEmail(true); close() }
  const submit = () => enter(() => joining ? signUp({ name: form.name.trim(), email: form.email.trim(), homeClub: form.homeClub }, joinWith) : signIn())

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={S.top} pointerEvents="none">
        <Photo src={require('../src/assets/welcome.jpg')} focus={['50%', '12%']} />
        <LinearGradient colors={['rgba(11,11,12,.75)', 'rgba(11,11,12,.3)', 'rgba(11,11,12,.55)', C.bg, C.bg]} locations={[0, 0.3, 0.55, 0.96, 1]} style={StyleSheet.absoluteFill} />
      </View>
      <View style={[S.header, { marginTop: top }]}>
        {email && <IconButton label="Back" style={S.back} onPress={() => { setEmail(false); setJoinWith(null) }}><IcoBack color={C.ink} /></IconButton>}
        <Logo />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[S.panel, { paddingBottom: bottom + 22 }]}>
        <T v="h1" style={{ fontSize: 40, lineHeight: 42 }}>{joining ? 'Join the club' : 'Welcome back'}</T>
        {!email && <T v="p" color={C.pale}>{joining ? 'Set up your membership in the app and train at any club.' : 'Check in, book a court and find your next class.'}</T>}
        <Segments value={mode} options={[['login', 'Log in'], ['signup', 'Sign up']]} onChange={(m) => { setMode(m); if (m === 'login') setJoinWith(null) }} />
        {email ? <>
          {joining && <Field label="Name" value={form.name} onChangeText={set('name')} autoComplete="name" textContentType="name" />}
          <Field label={joining ? 'Email' : 'Email (optional in this demo)'} value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
          {joining && <ClubSelect label="Home club" value={form.homeClub} onChange={set('homeClub')} />}
          {joinWith ? <View style={S.linked}><Brand name={joinWith} /><T style={{ flex: 1, color: C.ink }}>{joinWith} will be connected</T><IcoCheck width={20} height={20} color={C.green} /></View>
            : <Field label="Password" disabled placeholder="Not needed in this demo" />}
          <Button title={joining ? 'Create account' : 'Log in'} disabled={joining && !form.name.trim()} onPress={submit} />
        </> : <>
          {PROVIDERS.map((p) => <Button key={p} kind="white" title={`Continue with ${p}`} icon={(ink) => <Brand name={p} color={ink} size={20} />} onPress={() => { setVerify(false); setProvider(p) }} />)}
          <View style={S.or}><View style={S.dash} /><T v="p">or</T><View style={S.dash} /></View>
          <Button kind="line" title={joining ? 'Sign up with email' : 'Log in with email'} onPress={() => setEmail(true)} />
        </>}
        <T v="note" style={{ textAlign: 'center', marginTop: 4 }}>Unofficial concept with a demo sign-in. No password needed.</T>
      </ScrollView>

      <Sheet open={provider} close={close} title={joining ? `Sign up with ${provider}` : s.linked[provider] ? `Continue with ${provider}` : verify ? 'Confirm it’s you' : `${provider} isn’t connected yet`}>
        {joining ? <>
          <T>In the finished app, {provider}’s own sign-in opens here. Next, add your name and home club.</T>
          <Button title="Continue" onPress={startSignUp} />
          <Button kind="line" title="Cancel" onPress={close} />
        </> : s.linked[provider] ? <>
          <T>{provider} is connected to {s.member.name}’s membership. In the finished app, {provider}’s own sign-in opens here.</T>
          <Button title={`Continue as ${s.member.name.split(' ')[0]}`} onPress={() => enter(signIn)} />
          <Button kind="line" title="Cancel" onPress={close} />
        </> : verify ? <>
          <T>In the finished app, a one-time code goes to the email or phone on your membership. This demo skips it and connects {s.member.name}’s membership.</T>
          <Button title={`Connect ${provider} and log in`} onPress={() => enter(() => { link(provider); signIn() })} />
          <Button kind="line" title="Back" onPress={() => setVerify(false)} />
        </> : <>
          <T>Already a member? Connect {provider} to your membership once, then use it every time you log in.</T>
          <Button title="I’m a member, connect it" onPress={() => setVerify(true)} />
          <Button kind="line" title="I’m new, sign me up" onPress={startSignUp} />
          <TextButton title="Cancel" color={C.ink} style={{ alignSelf: 'center' }} onPress={close} />
        </>}
      </Sheet>
    </KeyboardAvoidingView>
  )
}

const S = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0, height: '72%', overflow: 'hidden' },
  header: { height: HEADER_H, alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: 10 },
  panel: { flexGrow: 1, justifyContent: 'flex-end', padding: 20, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  or: { flexDirection: 'row', alignItems: 'center', gap: 12 }, dash: { flex: 1, height: 1, backgroundColor: '#3a3b40' },
  linked: { minHeight: 50, paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.card, flexDirection: 'row', alignItems: 'center', gap: 10, fontFamily: F.medium },
})
