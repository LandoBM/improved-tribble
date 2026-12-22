import { Children, useEffect, useMemo, useRef, useState } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { FadeInDown, SlideInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import Svg, { Path } from 'react-native-svg'
import qrcode from 'qrcode-generator'
import { IcoCheck } from './art'
import { CLUBS, addDays, club, startOfDay } from './data'
import { C, F } from './theme'

// ---------- text
const VARIANT = StyleSheet.create({
  h1: { fontFamily: F.black, fontSize: 32, lineHeight: 34, textTransform: 'uppercase' },
  h2: { fontFamily: F.head, fontSize: 23, lineHeight: 27 },
  h3: { fontFamily: F.head, fontSize: 20, lineHeight: 24 },
  p: { fontFamily: F.text, fontSize: 14, lineHeight: 20, color: C.soft },
  body: { fontFamily: F.text, fontSize: 16, lineHeight: 23, color: C.pale },
  strong: { fontFamily: F.semi, fontSize: 16, lineHeight: 21 },
  note: { fontFamily: F.text, fontSize: 13, lineHeight: 18, color: C.soft },
})
export const T = ({ v = 'body', color, style, ...p }) => (
  <Text maxFontSizeMultiplier={1.3} {...(v[0] === 'h' && { accessibilityRole: 'header' })} {...p} style={[{ color: C.ink }, VARIANT[v], color && { color }, style]} />
)

// ---------- buttons
const press = ({ pressed }) => pressed && { opacity: 0.78, transform: [{ scale: 0.985 }] }
export function Button({ title, kind = 'gold', small, disabled, icon, style, onPress, ...p }) {
  const ink = disabled ? C.soft : { gold: C.bg, white: '#000' }[kind] ?? C.ink
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={(st) => [S.btn, S[kind], small && S.small, disabled && S.off, press(st), style]} {...p}>
      {icon?.(ink)}
      <Text maxFontSizeMultiplier={1.3} style={{ fontFamily: F.semi, fontSize: small ? 15 : 16, color: ink, textAlign: 'center', flexShrink: 1 }}>{title}</Text>
    </Pressable>
  )
}
export const TextButton = ({ title, color = C.gold, style, ...p }) => (
  <Pressable accessibilityRole="button" hitSlop={6} style={(st) => [{ minHeight: 40, justifyContent: 'center', alignSelf: 'flex-start' }, press(st), style]} {...p}>
    <Text style={{ fontFamily: F.semi, fontSize: 15, color }}>{title}</Text>
  </Pressable>
)
export const IconButton = ({ label, children, style, ...p }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} style={(st) => [S.icon, press(st), style]} {...p}>{children}</Pressable>
)

// ---------- layout
export const Card = ({ style, ...p }) => <View style={[S.card, style]} {...p} />
export const Between = ({ style, ...p }) => <View style={[S.between, style]} {...p} />

// Equal columns: the native stand-in for CSS grid.
export function Grid({ columns, gap = 10, children }) {
  const items = Children.toArray(children), rows = []
  for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns))
  return (
    <View style={{ gap }}>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap }}>
          {Array.from({ length: columns }, (_, k) => <View key={k} style={{ flex: 1 }}>{row[k]}</View>)}
        </View>
      ))}
    </View>
  )
}

export function List({ children }) {
  const items = Children.toArray(children)
  return <Card style={{ paddingVertical: 2 }}>{items.map((x, i) => <View key={x.key ?? i} style={i < items.length - 1 && S.ruled}>{x}</View>)}</Card>
}
export function Item({ title, lines = [], left, right, children, onPress, ...p }) {
  const Box = onPress ? Pressable : View
  return (
    <Box style={S.item} onPress={onPress} {...(onPress && { accessibilityRole: 'button' })} {...p}>
      {left}
      <View style={{ flex: 1 }}>
        <T v="strong">{title}</T>
        {lines.filter(Boolean).map((x) => <T v="p" key={x} style={{ marginTop: 2 }}>{x}</T>)}
        {children}
      </View>
      {right}
    </Box>
  )
}
export const Row = ({ k, children, color, end }) => (
  <View style={[S.row, !end && S.ruled]}>
    <T style={{ fontSize: 15, color: C.soft }}>{k}</T>
    <T style={{ fontSize: 15, fontFamily: F.medium, color: color ?? C.ink, flex: 1, textAlign: 'right' }}>{children}</T>
  </View>
)
export const Empty = ({ title, children }) => <Card style={{ gap: 8, paddingVertical: 24 }}><T v="h3">{title}</T><T v="p">{children}</T></Card>

// ---------- photos. contentPosition replaces object-position; the fade replaces ::after.
export const Photo = ({ src, focus = ['50%', '50%'], style, ...p }) => (
  <Image source={src} contentFit="cover" contentPosition={{ left: focus[0], top: focus[1] }} transition={150} style={[StyleSheet.absoluteFill, style]} {...p} />
)
export function Fade({ from = 'bottom', strength = 0.85, start = 0, reach = 0.6 }) {
  const dark = `rgba(0,0,0,${strength})`
  const dir = from === 'left' ? { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } } : { start: { x: 0, y: 1 }, end: { x: 0, y: 0 } }
  return <LinearGradient pointerEvents="none" colors={[dark, dark, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)']} locations={[0, start, reach, 1]} style={StyleSheet.absoluteFill} {...dir} />
}

// ---------- choices
export function Segments({ value, options, onChange }) {
  return (
    <View style={S.seg}>
      {options.map(([k, label]) => (
        <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: k === value }} onPress={() => onChange(k)} style={[S.segItem, k === value && { backgroundColor: C.ink }]}>
          <Text style={{ fontFamily: F.semi, fontSize: 16, color: k === value ? C.bg : C.ink }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  )
}

export function Switch({ on, flip, label }) {
  const x = useSharedValue(on ? 1 : 0)
  useEffect(() => { x.value = withTiming(on ? 1 : 0, { duration: 160 }) }, [on, x])
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * 20 }] }))
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} onPress={flip} style={S.switch}>
      <T style={{ flex: 1, fontFamily: F.medium, color: C.ink }}>{label}</T>
      <View style={[S.track, on && { backgroundColor: C.gold }]}><Animated.View style={[S.knob, { backgroundColor: on ? C.bg : C.ink }, knob]} /></View>
    </Pressable>
  )
}

export function Days({ value, onChange }) {
  const days = Array.from({ length: 6 }, (_, i) => addDays(startOfDay(new Date()), i))
  return (
    <Grid columns={6} gap={6}>
      {days.map((d) => { const on = +d === +value, ink = on ? C.bg : C.ink; return (
        <Pressable key={+d} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          onPress={() => onChange(d)} style={[S.day, on && { backgroundColor: C.gold }]}>
          <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: F.text, fontSize: 14, color: ink }}>{d.toLocaleDateString('en-US', { weekday: 'short' })}</Text>
          <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: F.head, fontSize: 21, color: ink }}>{d.getDate()}</Text>
        </Pressable>
      ) })}
    </Grid>
  )
}

// ---------- fields
export function Field({ label, disabled, style, ...p }) {
  const [on, setOn] = useState(false)
  return (
    <View style={{ gap: 6 }}>
      <T v="p" style={{ fontFamily: F.medium }}>{label}</T>
      <TextInput accessibilityLabel={label} editable={!disabled} placeholderTextColor={C.soft} selectionColor={C.gold} keyboardAppearance="dark"
        onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={[S.input, on && { borderColor: C.gold }, disabled && S.inputOff, style]} {...p} />
    </View>
  )
}
export function ClubSelect({ value, onChange, label = 'Club' }) {
  const [open, setOpen] = useState(false)
  return (
    <View style={{ gap: 6 }}>
      <T v="p" style={{ fontFamily: F.medium }}>{label}</T>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${club(value).name}`} onPress={() => setOpen(true)} style={[S.input, S.between]}>
        <T numberOfLines={1} style={{ flex: 1, fontFamily: F.medium, color: C.ink }}>{club(value).name}</T>
        <Ionicons name="chevron-down" size={18} color={C.gold} />
      </Pressable>
      <Sheet open={open} title={label} close={() => setOpen(false)}>
        <ScrollView style={{ maxHeight: 380 }}>
          {CLUBS.map((c) => (
            <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected: c.id === value }} onPress={() => { onChange(c.id); setOpen(false) }} style={[S.option, S.ruled]}>
              <T style={{ flex: 1, fontFamily: F.medium, color: C.ink }}>{c.name}</T>
              {c.id === value && <IcoCheck color={C.gold} />}
            </Pressable>
          ))}
        </ScrollView>
      </Sheet>
    </View>
  )
}

// ---------- sheet and toast
export function Sheet({ open, title, close, children }) {
  const { bottom } = useSafeAreaInsets()
  const shown = useRef({}) // keeps the last content on screen while the sheet fades out
  if (open) shown.current = { title, children }
  return (
    <Modal visible={!!open} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <View style={S.scrim}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close" onPress={close} />
        <Animated.View entering={SlideInDown.duration(260)} accessibilityViewIsModal style={[S.sheet, { paddingBottom: bottom + 20 }]}>
          <T v="h2">{shown.current.title}</T>{shown.current.children}
        </Animated.View>
      </View>
    </Modal>
  )
}
export function Toast({ text, bottom }) {
  if (!text) return null
  return (
    <Animated.View key={text} entering={FadeInDown.duration(220)} pointerEvents="none" accessibilityLiveRegion="polite" style={[S.toast, { bottom }]}>
      <IcoCheck width={20} height={20} color={C.bg} />
      <Text style={{ flex: 1, fontFamily: F.semi, fontSize: 15, color: C.bg }}>{text}</Text>
    </Animated.View>
  )
}

// ---------- brands and codes
export const PROVIDERS = ['Apple', 'Google']
export const Brand = ({ name, color = C.ink, size = 22 }) => <Ionicons name={`logo-${name.toLowerCase()}`} size={size} color={color} />

export function QR({ text, size = 200 }) {
  const { d, n } = useMemo(() => {
    const q = qrcode(0, 'M'); q.addData(text); q.make()
    const n = q.getModuleCount(); let d = ''
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
    return { d, n }
  }, [text])
  return <View accessible accessibilityRole="image" accessibilityLabel="Sample code"><Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}><Path d={d} fill={C.bg} /></Svg></View>
}
export const Pass = ({ code, name, note, size }) => (
  <View style={S.pass}><QR text={code} size={size} /><View style={{ alignItems: 'center' }}><T v="h3" color={C.bg}>{name}</T><T v="p" color="#4a4b50">{note}</T></View></View>
)

const S = StyleSheet.create({
  btn: { minHeight: 52, paddingHorizontal: 14, borderRadius: 14, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  gold: { backgroundColor: C.gold }, white: { backgroundColor: '#fff' }, dark: { backgroundColor: C.lift }, line: { borderWidth: 1, borderColor: C.edge },
  small: { minHeight: 44, borderRadius: 12, paddingHorizontal: 16 }, off: { backgroundColor: C.lift, borderWidth: 0 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  card: { padding: 16, borderRadius: 18, backgroundColor: C.card },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  ruled: { borderBottomWidth: 1, borderBottomColor: C.rule },
  item: { minHeight: 64, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 11 },
  seg: { flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: C.card },
  segItem: { flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  switch: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, backgroundColor: C.card, flexDirection: 'row', alignItems: 'center', gap: 16 },
  track: { width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: C.edge }, knob: { width: 24, height: 24, borderRadius: 12 },
  day: { height: 64, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  input: { height: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: C.edge, borderRadius: 12, backgroundColor: C.card, color: C.ink, fontFamily: F.medium, fontSize: 16 },
  inputOff: { backgroundColor: 'transparent', borderStyle: 'dashed' },
  option: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  scrim: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,.72)' },
  sheet: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 20, paddingTop: 24, gap: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#1f1f22' },
  toast: { position: 'absolute', left: 20, right: 20, padding: 14, borderRadius: 14, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', gap: 10 },
  pass: { padding: 20, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', gap: 12 },
})
