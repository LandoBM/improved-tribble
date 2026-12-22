import { useEffect } from 'react'
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { C } from './theme'

const logo = require('../src/assets/logo.png')
const gold = require('../src/assets/logo-gold.png')
const white = require('../src/assets/logo-white.png')
const text = require('../src/assets/logo-text.png')

const RATIO = 81 / 517
export const LOGO_W = 184
export const HEADER_H = 58 // header height below the status bar
const W = 300, H = W * RATIO, BAND = 14

const OUT = Easing.bezier(0.2, 0.7, 0.2, 1), IO = Easing.bezier(0.6, 0, 0.2, 1)

// React Native has no clip-path. A box with overflow hidden grows instead,
// uncovering the piece inside it from left to right.
function Reveal({ src, at, from = 0, slide = 0 }) {
  const box = useAnimatedStyle(() => ({ width: W * interpolate(at.value, [0, 1], [from, 1]), transform: [{ translateX: (at.value - 1) * slide }] }))
  return <Animated.View style={[S.clip, box]}><Image source={src} style={S.logo} /></Animated.View>
}

// Nor a mask-image. The shine is a narrow window sliding across a white copy of
// the logo, which slides the other way so it stays still. Three slices soften the edge.
function Shine({ at, offset, opacity }) {
  const x = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(at.value, [0, 1], [-60, W + 60]) + offset }] }))
  const still = useAnimatedStyle(() => ({ transform: [{ translateX: -interpolate(at.value, [0, 1], [-60, W + 60]) - offset }] }))
  return <Animated.View style={[S.clip, { width: BAND, opacity }, x]}><Animated.Image source={logo} tintColor="#fff" style={[S.logo, still]} /></Animated.View>
}

// Plays each time the app opens: the swoosh sweeps in, the name follows, a shine
// passes, then the logo shrinks into its place in the header. Tap to skip.
export function Splash({ done }) {
  const { height } = useWindowDimensions()
  const { top } = useSafeAreaInsets()
  const still = useReducedMotion()
  const start = still ? 1 : 0
  const a = useSharedValue(start), b = useSharedValue(start), c = useSharedValue(start), shine = useSharedValue(0), settle = useSharedValue(0), clear = useSharedValue(0)

  useEffect(() => {
    if (!still) {
      a.value = withTiming(1, { duration: 600, easing: OUT })
      b.value = withDelay(140, withTiming(1, { duration: 600, easing: OUT }))
      c.value = withDelay(500, withTiming(1, { duration: 600, easing: IO }))
      shine.value = withDelay(1000, withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) }))
      settle.value = withDelay(1600, withTiming(1, { duration: 550, easing: IO }))
      clear.value = withDelay(2050, withTiming(1, { duration: 350 }))
    }
    const id = setTimeout(done, still ? 600 : 2420)
    return () => clearTimeout(id)
  }, [])

  const rise = top + HEADER_H / 2 - height / 2
  const mark = useAnimatedStyle(() => ({ transform: [{ translateY: settle.value * rise }, { scale: interpolate(settle.value, [0, 1], [1, LOGO_W / W]) }] }))
  const cover = useAnimatedStyle(() => ({ opacity: 1 - clear.value }))
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { zIndex: 20 }, cover]}>
      <Pressable accessibilityLabel="LA Fitness" onPress={done} style={S.stage}>
        <Animated.View style={[{ width: W, height: H }, mark]}>
          <Reveal src={gold} at={a} slide={70} />
          <Reveal src={white} at={b} slide={70} />
          <Reveal src={text} at={c} from={0.3} />
          <Shine at={shine} offset={-BAND} opacity={0.45} />
          <Shine at={shine} offset={0} opacity={0.95} />
          <Shine at={shine} offset={BAND} opacity={0.45} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  )
}
export const Logo = () => <Image source={logo} accessibilityLabel="LA Fitness" style={{ width: LOGO_W, height: LOGO_W * RATIO }} />

const S = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  clip: { position: 'absolute', left: 0, top: 0, height: H, overflow: 'hidden' },
  logo: { width: W, height: H },
})
