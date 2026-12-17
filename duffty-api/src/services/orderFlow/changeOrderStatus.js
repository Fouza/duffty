// Back-office status changes: processing → shipped (tracking + email) → delivered
import * as databaseApi from '../databaseApi/index.js';
import { sendOrderShipped } from '../mailApi/emails.js';
import { badRequest } from '../../helpers/errors.js';
import cancelOrder from './cancelOrder.js';
import markOrderPaid from './markOrderPaid.js';

export const CARRIER_TRACKING_URLS = {
  DHL: (n) => `https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode=${encodeURIComponent(n)}`,
  DPD: (n) => `https://tracking.dpd.de/status/de_DE/parcel/${encodeURIComponent(n)}`,
  Hermes: (n) => `https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#${encodeURIComponent(n)}`,
  GLS: (n) => `https://gls-group.com/DE/de/paketverfolgung?match=${encodeURIComponent(n)}`,
  UPS: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`,
  'Deutsche Post': (n) => `https://www.deutschepost.de/de/s/sendungsverfolgung.html?piececode=${encodeURIComponent(n)}`,
};

export default async function changeOrderStatus(orderId, { status, note, tracking, notify = true }, by) {
  const order = await databaseApi.getOrderById(orderId, { withToken: true });
  if (!order) throw badRequest('Order not found');
  if (status === 'paid') return markOrderPaid(orderId, { by });
  if (status === 'cancelled') return cancelOrder(orderId, { by, note: note || 'Cancelled by shop', notify });
  if (!['processing', 'shipped', 'delivered'].includes(status)) throw badRequest('Unsupported status');
  const $set = { status };
  if (status === 'shipped' && tracking) {
    const carrier = tracking.carrier || 'DHL';
    $set.tracking = { carrier, number: tracking.number, url: tracking.url || (tracking.number && CARRIER_TRACKING_URLS[carrier]?.(tracking.number)) || '' };
  }
  const updated = await databaseApi.updateOrder(orderId, $set, { status, note, by });
  if (status === 'shipped' && notify) await sendOrderShipped(updated);
  return updated;
}
