import { ORDER_STATUS, PAYMENT_STATUS } from '@helpers/orderStatus.js';
export function OrderStatusBadge({ status }) {
  const s = ORDER_STATUS[status] || { label: status, color: 'secondary' };
  return <span className={`badge text-bg-${s.color} fw-semibold`}>{s.label}</span>;
}
export function PaymentBadge({ payment }) {
  if (!payment) return null;
  return <span className={`badge rounded-pill border border-${PAYMENT_STATUS[payment.status] || 'secondary'} text-${PAYMENT_STATUS[payment.status] || 'secondary'} fw-semibold`}>{payment.method === 'stripe' ? 'Online' : 'Bank transfer'} · {payment.status}</span>;
}
export function Badge({ color = 'secondary', children }) { return <span className={`badge text-bg-${color} fw-semibold`}>{children}</span>; }
