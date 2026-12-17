// Labels, colours and the next allowed actions for each order status
export const ORDER_STATUS = {
  pending: { label: 'Payment pending', color: 'secondary' },
  awaiting_payment: { label: 'Awaiting bank transfer', color: 'warning' },
  paid: { label: 'Paid – to prepare', color: 'info' },
  processing: { label: 'Processing', color: 'primary' },
  shipped: { label: 'Shipped', color: 'dark' },
  delivered: { label: 'Delivered', color: 'success' },
  cancelled: { label: 'Cancelled', color: 'danger' },
  refunded: { label: 'Refunded', color: 'danger' },
};
export const PAYMENT_STATUS = { pending: 'warning', paid: 'success', failed: 'danger', refunded: 'secondary', partially_refunded: 'secondary' };
export const NEXT_ACTIONS = {
  pending: ['cancelled'],
  awaiting_payment: ['paid', 'cancelled'],
  paid: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
  refunded: [],
};
export const ACTION_LABEL = { paid: 'Mark as paid', processing: 'Start preparing', shipped: 'Mark as shipped', delivered: 'Mark as delivered', cancelled: 'Cancel order' };
