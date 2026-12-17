// Emails + real-time back-office notification for a new (or newly paid) order
import { sendOrderConfirmation, sendAdminNewOrder } from '../mailApi/emails.js';
import { emitToStaff, SOCKET_EVENTS } from '../../socket.js';

export default async function notifyNewOrder(order) {
  emitToStaff(SOCKET_EVENTS.NEW_ORDER, { _id: String(order._id), number: order.number, total: order.total, email: order.email, status: order.status });
  await Promise.allSettled([sendOrderConfirmation(order), sendAdminNewOrder(order)]);
}
