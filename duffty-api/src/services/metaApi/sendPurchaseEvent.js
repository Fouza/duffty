// Meta Conversions API: sends the Purchase server-side (works even with ad blockers).
// Uses the same event_id as the browser Pixel so Meta de-duplicates.
import crypto from 'node:crypto';
import getSettings from '../databaseApi/Settings/getSettings.js';

const sha = (v) => (v ? crypto.createHash('sha256').update(String(v).trim().toLowerCase()).digest('hex') : undefined);

export default async function sendPurchaseEvent(order) {
  const s = await getSettings({ withSecrets: true });
  const { facebookPixelId: pixel, metaConversionsApiToken: token, metaTestEventCode } = s.marketing || {};
  if (!pixel || !token) return null;
  const a = order.shippingAddress || {};
  const body = {
    data: [{
      event_name: 'Purchase', event_time: Math.floor(Date.now() / 1000), event_id: `order-${order._id}`, action_source: 'website',
      event_source_url: order.marketing?.sourceUrl,
      user_data: {
        em: [sha(order.email)], fn: [sha(a.firstName)], ln: [sha(a.lastName)], ct: [sha(a.city)], zp: [sha(a.zip)], country: [sha(a.country)], ph: a.phone ? [sha(a.phone.replace(/\D/g, ''))] : undefined,
        client_ip_address: order.marketing?.ip, client_user_agent: order.marketing?.userAgent, fbp: order.marketing?.fbp, fbc: order.marketing?.fbc,
      },
      custom_data: { currency: 'EUR', value: order.total, content_type: 'product', contents: order.items.map((i) => ({ id: i.sku, quantity: i.quantity, item_price: i.unitPrice })), order_id: order.number },
    }],
    ...(metaTestEventCode ? { test_event_code: metaTestEventCode } : {}),
  };
  try {
    const r = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return r.json();
  } catch (e) {
    console.error('[meta capi]', e.message);
    return null;
  }
}
