// One function per transactional email. All read the shop settings for the footer.
import config from '../../config.js';
import sendMail from './sendMail.js';
import layout, { button, esc, money } from './layout.js';
import TEXTS from './texts.js';
import { pickLang } from '../../helpers/languages.js';
import getSettings from '../databaseApi/Settings/getSettings.js';

const T = (lang) => TEXTS[pickLang(lang)];
const nameOf = (o) => esc(o.shippingAddress?.firstName || o.firstName || '');

function orderTable(order, t, lang) {
  const rows = order.items.map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)} · ${i.sizeMl} ml × ${i.quantity}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #eee">${money(i.lineTotal, lang)}</td></tr>`).join('');
  const line = (l, v, b) => `<tr><td style="padding:4px 0;${b ? 'font-weight:bold;font-size:16px' : ''}">${l}</td><td align="right" style="padding:4px 0;${b ? 'font-weight:bold;font-size:16px' : ''}">${v}</td></tr>`;
  return `<table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px;margin:20px 0">${rows}
  ${line(t.subtotal, money(order.subtotal, lang))}
  ${order.discount ? line(`${t.discount}${order.couponCode ? ` (${esc(order.couponCode)})` : ''}`, `−${money(order.discount, lang)}`) : ''}
  ${line(t.shipping, order.shipping ? money(order.shipping, lang) : t.free)}
  ${line(t.total, money(order.total, lang), true)}
  <tr><td colspan="2" style="color:#777;font-size:12px">${t.vat(order.vatRate)}</td></tr></table>`;
}

const addressBlock = (a = {}) => [`${a.firstName || ''} ${a.lastName || ''}`, a.company, a.street, a.street2, `${a.zip || ''} ${a.city || ''}`, a.country].filter((x) => x && x.trim()).map(esc).join('<br>');

export async function sendOrderConfirmation(order) {
  const settings = await getSettings();
  const lang = pickLang(order.language); const t = T(lang);
  const b = settings.payments?.bankDetails || {};
  const bank = order.payment.method === 'bank_transfer' && order.payment.status !== 'paid'
    ? `<div style="background:#f7f5f2;padding:16px;margin:16px 0"><b>${t.bankTitle}</b><br>${esc(b.accountHolder || '')}<br>IBAN: ${esc(b.iban || '')}<br>BIC: ${esc(b.bic || '')}${b.bankName ? `<br>${esc(b.bankName)}` : ''}<br>${t.bankRef}: <b>${order.number}</b><br>${t.total}: <b>${money(order.total, lang)}</b></div>`
    : order.payment.status === 'paid' ? `<p>${t.orderPaid}</p>` : '';
  const link = `${config.shopUrl}/${lang}/order/${order._id}?token=${order.accessToken}`;
  const body = `<p>${t.orderIntro(nameOf(order), order.number)}</p>${bank}${orderTable(order, t, lang)}
    <p><b>${t.shipTo}</b><br>${addressBlock(order.shippingAddress)}</p>${order.accessToken ? button(link, t.viewOrder) : ''}`;
  return sendMail({ to: order.email, subject: `${t.orderTitle} – ${order.number}`, html: layout({ title: t.orderTitle, body, footer: t.footer, settings }), replyTo: settings.store?.email });
}

export async function sendOrderShipped(order) {
  const settings = await getSettings();
  const lang = pickLang(order.language); const t = T(lang);
  const tr = order.tracking || {};
  const body = `<p>${t.shippedIntro(nameOf(order), order.number)}</p>
    ${tr.number ? `<p>${esc(tr.carrier || '')} – ${t.trackingNumber}: <b>${esc(tr.number)}</b></p>` : ''}
    ${tr.url ? button(tr.url, t.track) : ''}<p><b>${t.shipTo}</b><br>${addressBlock(order.shippingAddress)}</p>`;
  return sendMail({ to: order.email, subject: `${t.shippedTitle} – ${order.number}`, html: layout({ title: t.shippedTitle, body, footer: t.footer, settings }), replyTo: settings.store?.email });
}

export async function sendOrderCancelled(order) {
  const settings = await getSettings();
  const t = T(order.language);
  return sendMail({ to: order.email, subject: `${t.cancelledTitle} – ${order.number}`, html: layout({ title: t.cancelledTitle, body: `<p>${t.cancelledIntro(nameOf(order), order.number)}</p>`, footer: t.footer, settings }), replyTo: settings.store?.email });
}

export async function sendNewsletterConfirm(sub) {
  const settings = await getSettings();
  const lang = pickLang(sub.language); const t = T(lang);
  const link = `${config.shopUrl}/${lang}/newsletter/confirm?token=${sub.confirmToken}`;
  return sendMail({ to: sub.email, subject: t.nlConfirmTitle, html: layout({ title: t.nlConfirmTitle, body: `<p>${t.nlConfirmIntro}</p>${button(link, t.nlConfirmBtn)}`, settings }) });
}

export async function sendNewsletterWelcome(sub) {
  const settings = await getSettings();
  const lang = pickLang(sub.language); const t = T(lang);
  const code = settings.newsletter?.welcomeCouponCode;
  const body = code
    ? `<p>${t.nlWelcomeIntro}</p><p style="font-size:24px;letter-spacing:4px;border:1px dashed #0b0b0b;padding:14px;text-align:center">${esc(code)}</p>${button(`${config.shopUrl}/${lang}/shop`, t.shopNow)}`
    : button(`${config.shopUrl}/${lang}/shop`, t.shopNow);
  return sendMail({ to: sub.email, subject: t.nlWelcomeTitle, html: layout({ title: t.nlWelcomeTitle, body, settings }) });
}

export async function sendPasswordReset({ email, token, lang, isStaff }) {
  const settings = await getSettings();
  const t = T(lang);
  const link = isStaff ? `${config.adminUrl}/reset-password?token=${token}` : `${config.shopUrl}/${pickLang(lang)}/account/reset?token=${token}`;
  return sendMail({ to: email, subject: t.resetTitle, html: layout({ title: t.resetTitle, body: `<p>${t.resetIntro}</p>${button(link, t.resetBtn)}`, settings }) });
}

export async function sendReviewRequest(order) {
  const settings = await getSettings();
  const lang = pickLang(order.language); const t = T(lang);
  const first = order.items[0];
  const link = `${config.shopUrl}/${lang}/review/${order._id}?token=${order.accessToken}`;
  return sendMail({ to: order.email, subject: t.reviewTitle, html: layout({ title: t.reviewTitle, body: `<p>${t.reviewIntro(nameOf(order))}</p>${first ? `<p><b>${esc(first.name)}</b></p>` : ''}${button(link, t.reviewBtn)}`, footer: t.footer, settings }) });
}

// Internal notifications (German, for the team)
export async function sendAdminNewOrder(order) {
  const settings = await getSettings();
  const to = settings.store?.orderNotificationEmail || settings.store?.email;
  if (!to) return null;
  const t = T('de');
  const body = `<p>Neue Bestellung <b>${order.number}</b> von ${esc(order.email)} (${order.payment.method === 'stripe' ? 'Online bezahlt' : 'Vorkasse – Zahlung ausstehend'}).</p>${orderTable(order, t, 'de')}${button(`${config.adminUrl}/orders/${order._id}`, 'Im Backoffice öffnen')}`;
  return sendMail({ to, subject: `🛍 Neue Bestellung ${order.number} – ${money(order.total)}`, html: layout({ title: 'Neue Bestellung', body, settings }) });
}

export async function sendAdminContactMessage(msg) {
  const settings = await getSettings();
  const to = settings.store?.email;
  if (!to) return null;
  const body = `<p><b>${esc(msg.name)}</b> &lt;${esc(msg.email)}&gt;${msg.orderNumber ? ` · Bestellung ${esc(msg.orderNumber)}` : ''}</p><p><b>${esc(msg.subject || '')}</b></p><p style="white-space:pre-wrap">${esc(msg.message)}</p>`;
  return sendMail({ to, replyTo: msg.email, subject: `Kontaktanfrage: ${msg.subject || msg.name}`, html: layout({ title: 'Neue Nachricht', body, settings }) });
}
