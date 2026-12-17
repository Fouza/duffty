// Branded HTML wrapper for every email (table layout for email clients)
import config from '../../config.js';

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (n, lang = 'de') => new Intl.NumberFormat({ de: 'de-DE', en: 'en-IE', fr: 'fr-FR' }[lang] || 'de-DE', { style: 'currency', currency: 'EUR' }).format(n || 0);

export const button = (href, label) =>
  `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:28px 0"><tr><td style="background:#0b0b0b"><a href="${href}" style="display:inline-block;padding:14px 30px;color:#fff;text-decoration:none;font-size:13px;letter-spacing:2px;text-transform:uppercase;font-family:Arial,sans-serif">${esc(label)}</a></td></tr></table>`;

export default function layout({ title, body, footer = '', settings = {} }) {
  const s = settings.store || {};
  const address = [s.companyName, s.street, `${s.zip || ''} ${s.city || ''}`.trim(), s.country].filter(Boolean).map(esc).join(' · ');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;background:#f4f2ef;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f2ef;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff">
<tr><td style="background:#0b0b0b;padding:28px;text-align:center">
  <a href="${config.shopUrl}" style="text-decoration:none;color:#fff"><div style="font-family:Georgia,'Times New Roman',serif;font-size:32px;letter-spacing:4px">DUFFTY</div>
  <div style="font-size:10px;letter-spacing:8px;margin-top:4px">PARFUMS</div></a>
</td></tr>
<tr><td style="padding:36px 36px 12px;font-size:15px;line-height:1.6">
  <h1 style="font-family:Georgia,serif;font-weight:normal;font-size:26px;margin:0 0 18px">${esc(title)}</h1>
  ${body}
</td></tr>
<tr><td style="padding:20px 36px 36px;font-size:12px;color:#777;line-height:1.5;border-top:1px solid #eee">
  ${footer}
  <p style="margin:10px 0 0">${address}${s.email ? ` · <a href="mailto:${esc(s.email)}" style="color:#777">${esc(s.email)}</a>` : ''}</p>
</td></tr></table></td></tr></table></body></html>`;
}
