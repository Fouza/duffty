// Opens a printable invoice or packing slip in a new window (Print → Save as PDF)
import { money, fmtDate, fullName } from './format.js';

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const addr = (a = {}) => [fullName(a), a.company, a.street, a.street2, `${a.zip || ''} ${a.city || ''}`, a.country].filter((x) => x && x.trim()).map(esc).join('<br>');

export function printDocument(order, settings, type = 'invoice') {
  const s = settings?.store || {};
  const invoice = type === 'invoice';
  const rows = order.items.map((i) => `<tr><td>${esc(i.sku)}</td><td>DUFFTY ${esc(i.name)} – Eau de Parfum ${i.sizeMl} ml</td><td class="r">${i.quantity}</td>${invoice ? `<td class="r">${money(i.unitPrice)}</td><td class="r">${money(i.lineTotal)}</td>` : '<td class="r">☐</td>'}</tr>`).join('');
  const net = order.total - order.vatAmount;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${invoice ? 'Rechnung' : 'Lieferschein'} ${order.number}</title>
<style>body{font-family:Arial,sans-serif;font-size:12px;color:#111;margin:40px}h1{font-family:Georgia,serif;font-weight:normal;font-size:26px;margin:0}.top{display:flex;justify-content:space-between;margin-bottom:40px}.logo{font-family:Georgia,serif;font-size:30px;letter-spacing:3px}.logo small{display:block;font-family:Arial;font-size:9px;letter-spacing:7px}
table{width:100%;border-collapse:collapse;margin:24px 0}th,td{padding:8px 6px;border-bottom:1px solid #ddd;text-align:left}th{font-size:10px;text-transform:uppercase;color:#666}.r{text-align:right}.tot td{border:0;padding:3px 6px}.grand td{font-weight:bold;font-size:14px;border-top:2px solid #111}.foot{margin-top:60px;font-size:10px;color:#666;border-top:1px solid #ddd;padding-top:10px}.cols{display:flex;gap:60px}</style></head><body>
<div class="top"><div class="logo">DUFFTY<small>PARFUMS</small></div><div style="text-align:right">${esc(s.companyName || '')}<br>${esc(s.street || '')}<br>${esc(s.zip || '')} ${esc(s.city || '')}<br>${esc(s.email || '')}</div></div>
<div class="cols"><div><b>${invoice ? 'Rechnungsadresse' : 'Lieferadresse'}</b><br>${addr(invoice ? order.billingAddress || order.shippingAddress : order.shippingAddress)}</div>
<div><h1>${invoice ? 'Rechnung' : 'Lieferschein'}</h1>${invoice ? 'Rechnungsnr.' : 'Bestellnr.'}: <b>${order.number}</b><br>Datum: ${fmtDate(order.payment?.paidAt || order.createdAt)}<br>Bestellung vom: ${fmtDate(order.createdAt)}<br>Zahlung: ${order.payment?.method === 'stripe' ? 'Online (Stripe)' : 'Vorkasse'}</div></div>
<table><thead><tr><th>Art.-Nr.</th><th>Artikel</th><th class="r">Menge</th>${invoice ? '<th class="r">Einzelpreis</th><th class="r">Gesamt</th>' : '<th class="r">Gepackt</th>'}</tr></thead><tbody>${rows}</tbody></table>
${invoice ? `<table style="width:320px;margin-left:auto"><tbody class="tot">
<tr><td>Zwischensumme</td><td class="r">${money(order.subtotal)}</td></tr>
${order.discount ? `<tr><td>Rabatt ${esc(order.couponCode || '')}</td><td class="r">−${money(order.discount)}</td></tr>` : ''}
<tr><td>Versand</td><td class="r">${money(order.shipping)}</td></tr>
<tr><td>Nettobetrag</td><td class="r">${money(net)}</td></tr>
<tr><td>zzgl. ${order.vatRate} % MwSt.</td><td class="r">${money(order.vatAmount)}</td></tr>
<tr class="grand"><td>Gesamtbetrag</td><td class="r">${money(order.total)}</td></tr></tbody></table>` : ''}
${order.customerNote ? `<p><b>Anmerkung:</b> ${esc(order.customerNote)}</p>` : ''}
<div class="foot">${esc(s.companyName || '')} · ${s.managingDirector ? `Geschäftsführung: ${esc(s.managingDirector)} · ` : ''}${s.registerCourt ? `${esc(s.registerCourt)} ${esc(s.registerNumber || '')} · ` : ''}${s.vatId ? `USt-IdNr.: ${esc(s.vatId)}` : ''}${invoice && settings?.payments?.bankDetails?.iban ? `<br>Bank: ${esc(settings.payments.bankDetails.bankName || '')} · IBAN ${esc(settings.payments.bankDetails.iban)} · BIC ${esc(settings.payments.bankDetails.bic || '')}` : ''}</div>
<script>window.onload=()=>window.print()</script></body></html>`;
  const w = window.open('', '_blank');
  w.document.write(html); w.document.close();
}
