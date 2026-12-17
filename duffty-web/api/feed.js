// Vercel function: serves /sitemap.xml and /feeds/products.xml from the API on the shop's own domain
// (Google and Meta want the sitemap / feed on the shop domain).
const ALLOWED = ['sitemap.xml', 'products.xml'];

export default async function handler(req, res) {
  const file = String(req.query.file || '');
  if (!ALLOWED.includes(file)) return res.status(404).send('Not found');
  const api = (process.env.VITE_API_URL || '').replace(/\/$/, '');
  const qs = req.query.lang ? `?lang=${encodeURIComponent(req.query.lang)}` : '';
  try {
    const r = await fetch(`${api}/api/feeds/${file}${qs}`);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.status(r.status).send(await r.text());
  } catch {
    res.status(502).send('Feed temporarily unavailable');
  }
}
