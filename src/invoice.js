import { jsPDF } from 'jspdf'
import logo from './assets/logo.png'
import { club, PLAN, money, longDate } from './data.js'

// Built-in PDF fonts cover Latin letters only, so long dashes become hyphens.
const plain = (t) => t.replace(/[–—]/g, '-').replace(/[’‘]/g, "'")

export const fileName = (inv) => `LA-Fitness-sample-invoice-${inv.key}.pdf`

export function invoicePdf(inv, member) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const L = 54, R = 558
  const text = (t, x, y, { size = 11, bold, color = '#1b1b1d', align } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(color)
    doc.text(plain(t), x, y, { align })
  }
  const rule = (y, color = '#d5d6d9') => doc.setDrawColor(color).setLineWidth(1).line(L, y, R, y)
  const soft = '#5a5b60'
  const home = club(member.homeClub)
  const [street, ...rest] = home.address.split(/, (?=[^,]+, GA)/)

  doc.setProperties({ title: `Sample invoice ${inv.number}`, subject: 'Design concept, not a real invoice' })

  // sample watermark, under the content
  doc.setFont('helvetica', 'bold').setFontSize(150).setTextColor('#f1f1f2')
  doc.text('SAMPLE', 150, 600, { angle: 42 })

  doc.setFillColor('#0b0b0c').rect(0, 0, 612, 104, 'F')
  doc.setFillColor('#f6a81c').rect(0, 104, 612, 4, 'F')
  doc.addImage(logo, 'PNG', L, 37, 191, 30)
  text('Invoice', R, 60, { size: 24, bold: true, color: '#ffffff', align: 'right' })

  text(`Invoice ${inv.number}`, L, 148, { size: 13, bold: true })
  text(`Issued ${longDate(inv.t)}`, L, 166, { color: soft })
  doc.setFillColor('#1d6b3a').roundedRect(R - 74, 132, 74, 30, 6, 6, 'F')
  text('PAID', R - 37, 152, { size: 14, bold: true, color: '#ffffff', align: 'center' })

  rule(188)
  text('Billed to', L, 214, { size: 10, color: soft })
  text(member.name, L, 232, { size: 12, bold: true })
  let y = 248
  for (const line of [member.email, member.phone].filter(Boolean)) { text(line, L, y); y += 16 }
  text(`Member since ${member.since}`, L, y)
  text('Home club', 320, 214, { size: 10, color: soft })
  text(home.name, 320, 232, { size: 12, bold: true })
  text(street, 320, 248)
  text(rest.join(', '), 320, 264)

  doc.setFillColor('#0b0b0c').rect(L, 318, R - L, 28, 'F')
  text('Description', L + 12, 336, { bold: true, color: '#ffffff' })
  text('Amount', R - 12, 336, { bold: true, color: '#ffffff', align: 'right' })
  text(PLAN.name, L + 12, 372, { size: 12, bold: true })
  text(`${longDate(inv.t)} to ${longDate(inv.end)}`, L + 12, 389, { color: soft })
  text(money(inv.amount), R - 12, 372, { size: 12, align: 'right' })
  rule(408)

  const total = (label, value, yy, bold) => {
    text(label, 380, yy, { size: bold ? 13 : 11, bold, color: bold ? '#1b1b1d' : soft })
    text(value, R - 12, yy, { size: bold ? 13 : 11, bold, align: 'right' })
  }
  total('Total', money(inv.amount), 436)
  total(`Paid ${longDate(inv.t)}`, `-${money(inv.amount)}`, 456)
  doc.setDrawColor('#f6a81c').setLineWidth(2).line(380, 470, R, 470)
  total('Balance due', money(0), 492, true)

  text('Payment', L, 436, { size: 10, color: soft })
  text('Automatic payment, card on file', L, 454)

  rule(700)
  text('Sample document from an unofficial app design concept.', L, 720, { size: 10, bold: true })
  text('Not issued by LA Fitness. Not a real charge, and not valid as proof of payment.', L, 735, { size: 10, color: soft })
  return doc
}

// On claude.ai the page has to ask the viewer before saving a file. Anywhere else, a normal download works.
export const getSaver = async () => {
  if (!window.claude?.use) return (name, blob) => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  }
  const downloads = await window.claude.use('downloads')
  return downloads && ((filename, data) => downloads.save({ filename, data }))
}
