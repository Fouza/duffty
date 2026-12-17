import { useI18n } from '@i18n/index.jsx';
import styles from './OrderSummary.module.scss';
export default function OrderSummary({ order }) {
  const { t, money, date } = useI18n();
  const a = order.shippingAddress || {};
  return (
    <div className={styles.wrap}>
      <div className={styles.meta}>
        <div><span>{t('account.date')}</span><b>{date(order.createdAt)}</b></div>
        <div><span>{t('order.status')}</span><b>{t(`order.statuses.${order.status}`)}</b></div>
        {order.tracking?.url && <div><span>{t('order.tracking')}</span><a href={order.tracking.url} target="_blank" rel="noreferrer" className="text-decoration-underline">{order.tracking.carrier} {order.tracking.number}</a></div>}
      </div>
      <ul className={styles.items}>
        {order.items.map((i) => (
          <li key={i.sku}>{i.image && <img src={i.image} alt="" />}<div className="flex-grow-1"><b>DUFFTY {i.name}</b><div className="fs-7 text-muted-2">{i.sizeMl} ml × {i.quantity}</div></div><b>{money(i.lineTotal)}</b></li>
        ))}
      </ul>
      <div className="row g-4">
        <div className="col-md-6"><h3 className={styles.h}>{t('order.shipTo')}</h3><p className="fs-7 mb-0">{a.firstName} {a.lastName}<br />{a.company && <>{a.company}<br /></>}{a.street}{a.street2 && <>, {a.street2}</>}<br />{a.zip} {a.city}<br />{a.country}</p></div>
        <div className="col-md-6">
          <dl className={styles.totals}>
            <div><dt>{t('cart.subtotal')}</dt><dd>{money(order.subtotal)}</dd></div>
            {order.discount > 0 && <div><dt>{t('checkout.discount')} {order.couponCode && `(${order.couponCode})`}</dt><dd>−{money(order.discount)}</dd></div>}
            <div><dt>{t('cart.shipping')}</dt><dd>{order.shipping ? money(order.shipping) : t('cart.free')}</dd></div>
            <div className={styles.grand}><dt>{t('cart.total')}</dt><dd>{money(order.total)}</dd></div>
          </dl>
          <p className="fs-8 text-muted-2 text-end">{t('checkout.vat', order.vatRate, money(order.vatAmount))}</p>
        </div>
      </div>
    </div>
  );
}
