// Vercel function for crawlers (Facebook, WhatsApp, Google, X, Pinterest...):
// returns index.html with the right <title>, description and image so link previews look good.
// Humans never hit this route (see the user-agent rewrite in vercel.json).
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default async function handler(req, res) {
  const host = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  const path = String(req.query.path || '/');
  const m = path.match(/^\/(de|en|fr)(\/.*)?$/);
  const lang = m?.[1] || 'de';
  const rest = m?.[2] || '';
  const api = (process.env.VITE_API_URL || '').replace(/\/$/, '');
  let html;
  try { html = await (await fetch(`${host}/index.html`)).text(); } catch { return res.status(500).send('error'); }
  let meta = {};
  try { meta = await (await fetch(`${api}/api/feeds/meta?lang=${lang}&path=${encodeURIComponent(rest)}`)).json(); } catch { /* defaults */ }
  const url = `${host}${path}`;
  const tags = [
    meta.title && `<meta property="og:title" content="${esc(meta.title)}">`,
    meta.description && `<meta property="og:description" content="${esc(meta.description)}">`,
    meta.image && `<meta property="og:image" content="${esc(meta.image)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:type" content="${meta.type === 'product' ? 'product' : 'website'}">`,
    '<meta property="og:site_name" content="DUFFTY Parfums">',
    '<meta name="twitter:card" content="summary_large_image">',
    meta.price && `<meta property="product:price:amount" content="${meta.price}"><meta property="product:price:currency" content="EUR">`,
    `<link rel="canonical" href="${esc(url)}">`,
  ].filter(Boolean).join('');
  html = html.replace(/<html lang="[a-z]+"/, `<html lang="${lang}"`);
  if (meta.title) html = html.replace(/<title>.*?<\/title>/, `<title>${esc(meta.title)}</title>`);
  if (meta.description) html = html.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${esc(meta.description)}" />`);
  html = html.replace('<!--meta-inject-->', tags);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  res.status(200).send(html);
}
