// Marketing & analytics. IDs come from the back office (Settings → Marketing & tracking).
// Scripts are injected only after consent. Events are sent to every active platform.
import { getConsent, onConsentChange } from './consent.js';

let marketing = {};
const loaded = new Set();
const w = typeof window !== 'undefined' ? window : {};

function addScript(src, id, attrs = {}) {
  if (document.getElementById(id)) return;
  const s = document.createElement('script');
  s.async = true; s.src = src; s.id = id;
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
  document.head.appendChild(s);
}

function gtag() { w.dataLayer = w.dataLayer || []; w.dataLayer.push(arguments); }  

function initGoogleConsentDefaults() {
  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || gtag;
  w.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
}

function updateGoogleConsent(c) {
  w.gtag?.('consent', 'update', {
    analytics_storage: c.statistics ? 'granted' : 'denied',
    ad_storage: c.marketing ? 'granted' : 'denied', ad_user_data: c.marketing ? 'granted' : 'denied', ad_personalization: c.marketing ? 'granted' : 'denied',
  });
}

const loaders = {
  gtm: (id) => { w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); addScript(`https://www.googletagmanager.com/gtm.js?id=${id}`, 'gtm'); },
  gtag: (ids) => { addScript(`https://www.googletagmanager.com/gtag/js?id=${ids[0]}`, 'gtag'); w.gtag('js', new Date()); ids.forEach((id) => w.gtag('config', id, { send_page_view: false })); },
  meta: (id) => {
    if (w.fbq) return;
    const n = (w.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); });  
    if (!w._fbq) w._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    addScript('https://connect.facebook.net/en_US/fbevents.js', 'fb-pixel');
    w.fbq('init', id);
    w.fbq('track', 'PageView'); // the page on which consent was given
  },
  tiktok: (id) => {
    if (w.ttq) return;
    const ttq = (w.ttq = w.ttq || []);
    ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
    ttq.setAndDefer = (t, e) => { t[e] = function () { t.push([e].concat([].slice.call(arguments, 0))); }; };  
    ttq.methods.forEach((m) => ttq.setAndDefer(ttq, m));
    addScript(`https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${id}&lib=ttq`, 'tt-pixel');
    ttq.page();
  },
  pinterest: (id) => {
    if (w.pintrk) return;
    w.pintrk = function () { w.pintrk.queue.push(Array.prototype.slice.call(arguments)); };  
    w.pintrk.queue = []; w.pintrk.version = '3.0';
    addScript('https://s.pinimg.com/ct/core.js', 'pin-tag');
    w.pintrk('load', id); w.pintrk('page');
  },
  snap: (id) => {
    if (w.snaptr) return;
    const a = (w.snaptr = function () { a.handleRequest ? a.handleRequest.apply(a, arguments) : a.queue.push(arguments); });  
    a.queue = [];
    addScript('https://sc-static.net/scevent.min.js', 'snap-pixel');
    w.snaptr('init', id);
    w.snaptr('track', 'PAGE_VIEW');
  },
  clarity: (id) => {
    w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };  
    addScript(`https://www.clarity.ms/tag/${id}`, 'clarity');
  },
  custom: (html) => {
    const tpl = document.createElement('div'); tpl.innerHTML = html;
    tpl.querySelectorAll('script').forEach((old) => { const s = document.createElement('script'); [...old.attributes].forEach((a) => s.setAttribute(a.name, a.value)); s.text = old.text; document.head.appendChild(s); });
  },
};

function load(key, ...args) { if (loaded.has(key)) return; loaded.add(key); try { loaders[key](...args); } catch (e) { console.warn('tracking', key, e); } }

function apply(c) {
  if (!c) return;
  updateGoogleConsent(c);
  const m = marketing;
  if ((c.statistics || c.marketing) && m.gtmContainerId) load('gtm', m.gtmContainerId);
  const gIds = [c.statistics && m.ga4MeasurementId, c.marketing && m.googleAdsId].filter(Boolean);
  if (gIds.length) load('gtag', gIds);
  if (c.statistics && m.microsoftClarityId) load('clarity', m.microsoftClarityId);
  if (c.marketing) {
    if (m.facebookPixelId) load('meta', m.facebookPixelId);
    if (m.tiktokPixelId) load('tiktok', m.tiktokPixelId);
    if (m.pinterestTagId) load('pinterest', m.pinterestTagId);
    if (m.snapPixelId) load('snap', m.snapPixelId);
    if (m.customHeadHtml) load('custom', m.customHeadHtml);
  }
}

export function initTracking(settingsMarketing = {}) {
  marketing = settingsMarketing || {};
  initGoogleConsentDefaults();
  apply(getConsent());
  onConsentChange(apply);
}

// event: PageView | ViewContent | AddToCart | InitiateCheckout | Purchase | Search | Lead | AddToWishlist
// data: { value, currency, items: [{ id, name, price, quantity }], orderId, query }
export function track(event, data = {}) {
  const c = getConsent() || {};
  const items = data.items || [];
  const value = data.value; const currency = 'EUR';
  const eventId = data.orderId ? `order-${data.orderId}` : undefined; // same id as the server-side Meta event

  if (c.statistics || c.marketing) {
    const gaName = { PageView: 'page_view', ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase', Search: 'search', Lead: 'generate_lead', AddToWishlist: 'add_to_wishlist' }[event];
    const gaItems = items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity || 1, item_brand: 'DUFFTY' }));
    w.dataLayer?.push({ event: gaName, ecommerce: { currency, value, items: gaItems, transaction_id: data.orderNumber } });
    if (loaded.has('gtag')) w.gtag('event', gaName, { currency, value, items: gaItems, transaction_id: data.orderNumber, search_term: data.query, page_location: location.href });
    if (event === 'Purchase' && c.marketing && marketing.googleAdsId && marketing.googleAdsConversionLabel) w.gtag?.('event', 'conversion', { send_to: `${marketing.googleAdsId}/${marketing.googleAdsConversionLabel}`, value, currency, transaction_id: data.orderNumber });
  }
  if (!c.marketing) return;
  const contents = items.map((i) => ({ id: i.id, quantity: i.quantity || 1, item_price: i.price }));
  const fbData = { value, currency, content_type: 'product', content_ids: items.map((i) => i.id), contents, search_string: data.query };
  if (w.fbq) event === 'PageView' ? w.fbq('track', 'PageView') : w.fbq('track', event, fbData, eventId ? { eventID: eventId } : undefined);
  if (w.ttq) {
    const tt = { ViewContent: 'ViewContent', AddToCart: 'AddToCart', InitiateCheckout: 'InitiateCheckout', Purchase: 'CompletePayment', Search: 'Search', Lead: 'Subscribe', AddToWishlist: 'AddToWishlist' }[event];
    if (event === 'PageView') w.ttq.page(); else if (tt) w.ttq.track(tt, { value, currency, contents: items.map((i) => ({ content_id: i.id, content_name: i.name, quantity: i.quantity || 1, price: i.price })), content_type: 'product' }, eventId ? { event_id: eventId } : undefined);
  }
  if (w.pintrk) {
    const pin = { PageView: 'pagevisit', ViewContent: 'pagevisit', AddToCart: 'addtocart', Purchase: 'checkout', Search: 'search', Lead: 'signup' }[event];
    if (pin) w.pintrk('track', pin, { value, currency, order_id: data.orderNumber, line_items: items.map((i) => ({ product_id: i.id, product_price: i.price, product_quantity: i.quantity || 1 })) });
  }
  if (w.snaptr) {
    const sn = { PageView: 'PAGE_VIEW', ViewContent: 'VIEW_CONTENT', AddToCart: 'ADD_CART', InitiateCheckout: 'START_CHECKOUT', Purchase: 'PURCHASE', Search: 'SEARCH', Lead: 'SIGN_UP' }[event];
    if (sn) w.snaptr('track', sn, { price: value, currency, transaction_id: data.orderNumber, item_ids: items.map((i) => i.id) });
  }
}

// Meta browser ids, sent with the order for the server-side Conversions API
export function getMetaIds() {
  const ck = Object.fromEntries(document.cookie.split('; ').map((x) => x.split('=')));
  return { fbp: ck._fbp, fbc: ck._fbc };
}
