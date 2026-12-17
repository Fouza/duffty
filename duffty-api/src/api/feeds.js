// SEO and marketing feeds: sitemap (Google), product feed (Google Merchant Center, Meta catalogue, TikTok, Pinterest)
import { Router } from 'express';
import config from '../config.js';
import * as databaseApi from '../services/databaseApi/index.js';
import { LANGUAGES, pickLang, tr } from '../helpers/languages.js';
import { esc } from '../services/mailApi/layout.js';

const stripHtml = (s = '') => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export default () => {
  const router = Router();

  router.get('/sitemap.xml', async (_req, res) => {
    const [{ items: products }, collections, pages] = await Promise.all([
      databaseApi.getShopProducts({ limit: 100 }), databaseApi.getCollections(), databaseApi.getPages(),
    ]);
    const paths = ['', '/shop', '/contact', ...collections.map((c) => `/collections/${c.slug}`), ...products.map((p) => `/p/${p.slug}`), ...pages.map((p) => `/page/${p.slug}`)];
    const alts = (path) => LANGUAGES.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${config.shopUrl}/${l}${path}"/>`).join('')
      + `<xhtml:link rel="alternate" hreflang="x-default" href="${config.shopUrl}/de${path}"/>`;
    const all = paths.flatMap((path) => LANGUAGES.map((l) => `<url><loc>${config.shopUrl}/${l}${path}</loc>${alts(path)}</url>`));
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600')
      .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${all.join('')}</urlset>`);
  });

  // One item per size. Use the URL in Google Merchant Center and Meta Commerce Manager (scheduled feed).
  router.get('/products.xml', async (req, res) => {
    const lang = pickLang(req.query.lang);
    const { items } = await databaseApi.getShopProducts({ limit: 100 });
    const full = await databaseApi.getProductsByIds(items.map((p) => p._id));
    const settings = await databaseApi.getSettings();
    const zone = settings.shipping?.zones?.[0];
    const entries = full.flatMap((p) => p.variants.map((v) => {
      const desc = stripHtml(tr(p.description, lang)) || tr(p.shortDescription, lang) || p.name;
      const imgs = (p.images || []).map((i) => i.url);
      const sale = v.compareAtPrice && v.compareAtPrice > v.price;
      return `<item>
<g:id>${esc(v.sku)}</g:id><g:item_group_id>${esc(p.slug)}</g:item_group_id>
<title>${esc(`DUFFTY ${p.name} ${tr(p.subtitle, lang) || 'Eau de Parfum'} ${v.sizeMl} ml`)}</title>
<description>${esc(desc.slice(0, 4900))}</description>
<link>${config.shopUrl}/${lang}/p/${p.slug}?size=${v.sizeMl}</link>
${imgs[0] ? `<g:image_link>${esc(imgs[0])}</g:image_link>` : ''}${imgs.slice(1, 10).map((u) => `<g:additional_image_link>${esc(u)}</g:additional_image_link>`).join('')}
<g:availability>${v.stock > 0 ? 'in_stock' : 'out_of_stock'}</g:availability>
<g:price>${(sale ? v.compareAtPrice : v.price).toFixed(2)} EUR</g:price>${sale ? `<g:sale_price>${v.price.toFixed(2)} EUR</g:sale_price>` : ''}
<g:unit_pricing_measure>${v.sizeMl} ml</g:unit_pricing_measure><g:unit_pricing_base_measure>100 ml</g:unit_pricing_base_measure>
<g:brand>DUFFTY Parfums</g:brand><g:condition>new</g:condition>${p.gtin ? `<g:gtin>${esc(p.gtin)}</g:gtin>` : '<g:identifier_exists>no</g:identifier_exists>'}
<g:google_product_category>479</g:google_product_category><g:product_type>Parfum &gt; ${esc(p.gender)}</g:product_type>
<g:gender>${p.gender === 'homme' ? 'male' : p.gender === 'femme' ? 'female' : 'unisex'}</g:gender><g:age_group>adult</g:age_group><g:size>${v.sizeMl} ml</g:size>
${zone ? `<g:shipping><g:country>DE</g:country><g:price>${(v.price >= (settings.shipping.freeShippingThreshold || Infinity) ? 0 : zone.price).toFixed(2)} EUR</g:price></g:shipping>` : ''}
</item>`;
    }));
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600')
      .send(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>DUFFTY Parfums</title><link>${config.shopUrl}</link><description>DUFFTY Parfums product feed</description>${entries.join('')}</channel></rss>`);
  });

  // Small data the shop's Vercel function uses to put the right title/image in link previews (Facebook, WhatsApp...)
  router.get('/meta', async (req, res) => {
    const lang = pickLang(req.query.lang);
    const path = String(req.query.path || '');
    const settings = await databaseApi.getSettings();
    let meta = { title: tr(settings.seo?.defaultTitle, lang) || 'DUFFTY Parfums', description: tr(settings.seo?.defaultDescription, lang), image: settings.seo?.ogImage || settings.hero?.[0]?.image };
    const m = path.match(/^\/p\/([^/?]+)/);
    const c = path.match(/^\/collections\/([^/?]+)/);
    if (m) {
      const p = await databaseApi.getProductBySlug(m[1]);
      if (p) meta = { title: tr(p.seo?.title, lang) || `DUFFTY ${p.name} – ${tr(p.subtitle, lang)}`, description: tr(p.seo?.description, lang) || tr(p.shortDescription, lang), image: p.images?.[0]?.url, price: Math.min(...p.variants.map((v) => v.price)), type: 'product' };
    } else if (c) {
      const col = await databaseApi.getCollectionBySlug(c[1]);
      if (col) meta = { title: tr(col.seo?.title, lang) || `${tr(col.name, lang)} – DUFFTY Parfums`, description: tr(col.seo?.description, lang) || tr(col.description, lang), image: col.image || meta.image };
    }
    res.set('Cache-Control', 'public, max-age=300').json(meta);
  });

  return router;
};
