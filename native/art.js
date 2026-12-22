// Illustrations and icons. Pass color to tint an icon.
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'

export const EmptyBar = (p) => (
<Svg width="390" height="250" viewBox="0 0 390 250" {...p}>
<Defs><LinearGradient id="st" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#f0f0f1" /><Stop offset=".45" stopColor="#a4a6ab" /><Stop offset="1" stopColor="#5a5b60" /></LinearGradient></Defs>
<G fill="#232326" stroke="#3f4045" strokeWidth="2"><Rect x="82" y="10" width="30" height="230" /><Rect x="278" y="10" width="30" height="230" /></G>
<G fill="#0b0b0c"><Circle cx="97" cy="30" r="5" /><Circle cx="97" cy="56" r="5" /><Circle cx="97" cy="146" r="5" /><Circle cx="97" cy="172" r="5" /><Circle cx="97" cy="198" r="5" /><Circle cx="97" cy="224" r="5" /><Circle cx="293" cy="30" r="5" /><Circle cx="293" cy="56" r="5" /><Circle cx="293" cy="146" r="5" /><Circle cx="293" cy="172" r="5" /><Circle cx="293" cy="198" r="5" /><Circle cx="293" cy="224" r="5" /></G>
<Rect x="60" y="95" width="270" height="10" fill="url(#st)" />
<Path d="M124 100h50M216 100h50" stroke="#4a4b50" strokeWidth="10" strokeDasharray="1.5 2" />
<Rect x="6" y="90" width="50" height="20" rx="3" fill="url(#st)" /><Rect x="334" y="90" width="50" height="20" rx="3" fill="url(#st)" />
<Rect x="54" y="84" width="9" height="32" rx="2" fill="url(#st)" /><Rect x="327" y="84" width="9" height="32" rx="2" fill="url(#st)" />
<Path d="M76 82v36h42V84" fill="none" stroke="#f6a81c" strokeWidth="9" strokeLinejoin="round" /><Path d="M314 82v36h-42V84" fill="none" stroke="#f6a81c" strokeWidth="9" strokeLinejoin="round" />
</Svg>
)
export const IcoRacquet = (p) => (
<Svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#a9abb1" strokeWidth="2.4" {...p}><Ellipse cx="18" cy="11" rx="8" ry="9" transform="rotate(35 18 11)" /><Path d="M12 18 4 27" /><Circle cx="25" cy="25" r="2" /></Svg>
)
export const IcoCycle = (p) => (
<Svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#a9abb1" strokeWidth="2.4" {...p}><Circle cx="21" cy="19" r="7" /><Path d="M21 19 14 9M10 9h8M12 26l3-17M7 26h11M21 19l3-13h4" /></Svg>
)
export const IcoGroup = (p) => (
<Svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#a9abb1" strokeWidth="2.4" {...p}><Circle cx="9" cy="8" r="3.5" /><Circle cx="21" cy="8" r="3.5" /><Path d="M3 26v-6c0-4 3-6 6-6s6 2 6 6v6M15 20c0-4 3-6 6-6s6 2 6 6v6" /></Svg>
)
export const IcoPool = (p) => (
<Svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#a9abb1" strokeWidth="2.4" {...p}><Path d="M2 18c4-4 6-4 9 0s5 4 8 0 5-4 9 0M2 25c4-4 6-4 9 0s5 4 8 0 5-4 9 0" /><Circle cx="20" cy="8" r="3.5" /><Path d="M4 12l9-4 4 5" /></Svg>
)
export const IcoHome = (p) => (
<Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><Path d="M3 11 12 3l9 8v10h-6v-7H9v7H3z" /></Svg>
)
export const IcoReserve = (p) => (
<Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><Path d="M7 12h10M4 6h3v12H4zM17 6h3v12h-3zM1.5 9.500v5M22.5 9.500v5" /></Svg>
)
export const IcoCode = (p) => (
<Svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" {...p}><Path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 21h1M21 14h-1" /></Svg>
)
export const IcoCal = (p) => (
<Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><Path d="M3 5h18v16H3zM3 10h18M8 2v5M16 2v5" /></Svg>
)
export const IcoUser = (p) => (
<Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><Circle cx="12" cy="8" r="4.5" /><Path d="M3.5 21c1-5 4-7 8.5-7s7.5 2 8.5 7" /></Svg>
)
export const IcoMenu = (p) => (
<Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" {...p}><Path d="M3 7h18M3 13h18M3 19h11" /></Svg>
)
export const IcoMail = (p) => (
<Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><Path d="M3 5.5h18v13H3zM3 6l9 7 9-7" /></Svg>
)
export const IcoBack = (p) => <Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" {...p}><Path d="M15 4 7 12l8 8" /></Svg>
export const IcoClose = (p) => <Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" {...p}><Path d="M5 5l14 14M19 5 5 19" /></Svg>
export const IcoStar = (p) => <Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" {...p}><Path d="M12 3l2.7 5.9 6.3.7-4.7 4.3 1.3 6.300L12 17l-5.6 3.2 1.3-6.300L3 9.600l6.3-.7z" /></Svg>
export const IcoCheck = (p) => <Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" {...p}><Path d="M4 12.5 10 18 20 6" /></Svg>
export const IcoDown = (p) => <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" {...p}><Path d="M12 3v12M6.5 10l5.5 5.5 5.5-5.500M4 20.500h16" /></Svg>
