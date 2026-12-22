import { Platform } from 'react-native'
import { Asset } from 'expo-asset'
import * as FS from 'expo-file-system/legacy'
import * as ImagePicker from 'expo-image-picker'
import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'
import { PLAN, club, longDate, money } from './data'
import { uid } from './store'

const web = Platform.OS === 'web'

// ---------- club photos
// iOS can move the app's folder when it updates, so only the file name is saved.
export const photoUri = (name) => (!name || web ? name : FS.documentDirectory + name)

export async function pickClubPhoto(id) {
  const pick = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [16, 10], quality: 0.8 })
  if (pick.canceled) return null
  const { uri } = pick.assets[0]
  if (web) return uri
  const name = `club-${id}-${uid()}.jpg`
  await FS.copyAsync({ from: uri, to: FS.documentDirectory + name })
  return name
}
export const removePhoto = (name) => { if (name && !web) FS.deleteAsync(FS.documentDirectory + name, { idempotent: true }).catch(() => {}) }

// ---------- invoices
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

async function logoTag() {
  try {
    const asset = await Asset.fromModule(require('../src/assets/logo.png')).downloadAsync()
    const src = web ? asset.uri : `data:image/png;base64,${await FS.readAsStringAsync(asset.localUri, { encoding: 'base64' })}`
    return `<img src="${src}" width="191" height="30">`
  } catch { return '<b style="font-size:20px">LA Fitness</b>' }
}

export async function invoiceHtml(inv, m) {
  const home = club(m.homeClub), [street, ...rest] = home.address.split(/, (?=[^,]+, GA)/)
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Sample invoice ${esc(inv.number)}</title><style>
@page{size:612pt 792pt;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:14px/1.45 Helvetica,Arial,sans-serif;color:#1b1b1d}header{background:#0b0b0c;color:#fff;border-bottom:5px solid #f6a81c;padding:44px 60px;display:flex;justify-content:space-between;align-items:center;font-size:30px;font-weight:700}
main{padding:36px 60px;position:relative}.mark{position:absolute;left:60px;top:300px;font-size:150px;font-weight:700;color:#f1f1f2;transform:rotate(-38deg);z-index:-1}
.two{display:flex;justify-content:space-between;gap:30px}.two>div{flex:1}small{color:#5a5b60;font-size:13px}h2{font-size:17px;margin:0}
.paid{flex:none!important;align-self:flex-start;background:#1d6b3a;color:#fff;font-weight:700;padding:8px 20px;border-radius:8px}hr{border:0;border-top:1px solid #d5d6d9;margin:22px 0}
table{width:100%;border-collapse:collapse;margin:28px 0 24px}th{background:#0b0b0c;color:#fff;text-align:left;padding:10px 14px}td{padding:16px 14px;border-bottom:1px solid #d5d6d9;vertical-align:top}.r{text-align:right}
.sum div{display:flex;justify-content:space-between;padding:5px 0}.due{border-top:3px solid #f6a81c;margin-top:8px;font-size:17px;font-weight:700}footer{margin-top:90px;border-top:1px solid #d5d6d9;padding-top:16px}</style></head><body>
<header>${await logoTag()}<span>Invoice</span></header><main><div class="mark">SAMPLE</div>
<div class="two"><div><h2>Invoice ${esc(inv.number)}</h2><small>Issued ${longDate(inv.t)}</small></div><div class="paid">PAID</div></div><hr>
<div class="two"><div><small>Billed to</small><br><b>${esc(m.name)}</b><br>${[m.email, m.phone].filter(Boolean).map((x) => esc(x) + '<br>').join('')}Member since ${esc(m.since)}</div>
<div><small>Home club</small><br><b>${esc(home.name)}</b><br>${esc(street)}<br>${esc(rest.join(', '))}</div></div>
<table><tr><th>Description</th><th class="r">Amount</th></tr><tr><td><b>${esc(PLAN.name)}</b><br><small>${longDate(inv.t)} to ${longDate(inv.end)}</small></td><td class="r">${money(inv.amount)}</td></tr></table>
<div class="two"><div><small>Payment</small><br>Automatic payment, card on file</div><div class="sum"><div><span>Total</span><span>${money(inv.amount)}</span></div><div><span>Paid ${longDate(inv.t)}</span><span>-${money(inv.amount)}</span></div><div class="due"><span>Balance due</span><span>${money(0)}</span></div></div></div>
<footer><b>Sample document from an unofficial app design concept.</b><br><small>Not issued by LA Fitness. Not a real charge, and not valid as proof of payment.</small></footer></main></body></html>`
}

// Makes the PDF, gives it a readable name, then opens the phone's share sheet (Save to Files, Mail, Drive...).
export async function shareInvoice(inv, member) {
  const html = await invoiceHtml(inv, member)
  if (web) {
    const page = window.open('', '_blank')
    if (!page) throw new Error('blocked')
    page.document.write(html); page.document.close()
    return
  }
  const { uri } = await Print.printToFileAsync({ html, width: 612, height: 792, margins: { top: 0, right: 0, bottom: 0, left: 0 } })
  const to = `${FS.cacheDirectory}LA-Fitness-sample-invoice-${inv.key}.pdf`
  await FS.deleteAsync(to, { idempotent: true })
  await FS.moveAsync({ from: uri, to })
  await Sharing.shareAsync(to, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `${inv.month} invoice` })
}
