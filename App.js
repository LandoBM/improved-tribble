import { useCallback, useEffect, useRef, useState } from 'react'
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import Animated, { FadeIn } from 'react-native-reanimated'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular'
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium'
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold'
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold'
import { BarlowCondensed_800ExtraBold } from '@expo-google-fonts/barlow-condensed/800ExtraBold'
import * as A from './native/art'
import { Auth } from './native/auth'
import { SCREENS } from './native/screens'
import { HEADER_H, Logo, Splash } from './native/splash'
import { useStore } from './native/store'
import { C, F } from './native/theme'
import { IconButton, Toast } from './native/ui'

SplashScreen.preventAutoHideAsync().catch(() => {}) // hold the black launch screen until fonts and saved data are ready

const TABS = [
  ['home', 'Home', A.IcoHome], ['reserve', 'Reserve', A.IcoReserve], ['check-in', 'Check in', A.IcoCode],
  ['bookings', 'Bookings', A.IcoCal], ['account', 'Account', A.IcoUser],
]

function Main() {
  const { top, bottom } = useSafeAreaInsets()
  const store = useStore()
  const [fonts, fontError] = useFonts({ Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold })
  const [route, setRoute] = useState('home')
  const [toast, setToast] = useState('')
  const [splash, setSplash] = useState(true)
  const page = useRef(null)
  const ready = store.loaded && (fonts || fontError)
  const { Screen, tab, back, props } = SCREENS[route]
  const session = store.s.session, up = route === 'menu' ? 'home' : back ?? (route === 'home' ? null : 'home')

  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}) }, [ready])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(id)
  }, [toast])
  // Android's back button steps up a screen; on Home it leaves the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (!session || !up) return false; setRoute(up); return true })
    return () => sub.remove()
  }, [session, up])
  const done = useCallback(() => setSplash(false), [])
  const toEnd = () => setTimeout(() => page.current?.scrollToEnd({ animated: true }), 120)

  if (!ready) return <View style={S.app} />
  return (
    <View style={S.app}>
      <StatusBar style="light" />
      {!session ? <Auth {...store} go={setRoute} /> : (
        <View style={S.frame}>
          <View style={[S.header, { marginTop: top }]}>
            {route === 'menu' ? <IconButton label="Close menu" onPress={() => setRoute('home')}><A.IcoClose color={C.ink} /></IconButton>
              : back ? <IconButton label="Back" onPress={() => setRoute(back)}><A.IcoBack color={C.ink} /></IconButton>
              : <IconButton label="Menu" onPress={() => setRoute('menu')}><A.IcoMenu color={C.ink} /></IconButton>}
            <Logo />
            <IconButton label="Messages" onPress={() => setRoute('messages')}><A.IcoMail color={C.ink} /></IconButton>
          </View>
          <Animated.View key={route} entering={FadeIn.duration(180)} style={{ flex: 1 }}>
            <ScrollView ref={page} contentContainerStyle={S.page} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets indicatorStyle="white">
              <Screen {...store} {...props} go={setRoute} say={setToast} toEnd={toEnd} />
            </ScrollView>
          </Animated.View>
          <View style={[S.tabs, { paddingBottom: Math.max(bottom, 10) }]}>
            {TABS.map(([r, label, Icon]) => { const on = (tab ?? route) === r; return (
              <Pressable key={r} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={() => setRoute(r)} style={S.tab}>
                {r === 'check-in' ? <View style={S.scan}><Icon color={C.bg} /></View> : <>
                  <Icon color={on ? C.gold : C.soft} /><Text maxFontSizeMultiplier={1.1} style={{ fontFamily: F.medium, fontSize: 13, color: on ? C.gold : C.soft }}>{label}</Text></>}
              </Pressable>
            ) })}
          </View>
          <Toast text={toast} bottom={Math.max(bottom, 10) + 72} />
        </View>
      )}
      {splash && <Splash done={done} />}
    </View>
  )
}

export default function App() {
  return <SafeAreaProvider style={{ backgroundColor: C.bg }}><Main /></SafeAreaProvider>
}

const S = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { height: HEADER_H, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  page: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28, gap: 16 },
  tabs: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 10, backgroundColor: '#131315', borderTopWidth: 1, borderTopColor: C.rule },
  tab: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', gap: 3 },
  scan: { width: 58, height: 52, borderRadius: 14, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
})
