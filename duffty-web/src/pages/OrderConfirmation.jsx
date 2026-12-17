import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { fetchPublicOrder } from '@api/shop.js';
import { cartActions } from '@store/cartSlice.js';
import { track } from '@helpers/tracking.js';
import Seo from '@components/Seo/Seo.jsx';
import Spinner from '@components/Spinner/Spinner.jsx';
import Icon from '@components/Icon/Icon.jsx';
import OrderSummary from '@components/OrderSummary/OrderSummary.jsx';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const token = params.get('token');
  const { t, money, link } = useI18n();
  const dispatch = useDispatch();
  const customer = useSelector((s) => s.auth.customer);
  const [order, setOrder] = useState(undefined);

  useEffect(() => {
    let tries = 0; let timer;
    const load = () => fetchPublicOrder(id, token).then((o) => {
      setOrder(o);
      // Stripe redirects before the webhook arrives: re-check a few times
      if (params.get('paid') && o.payment.status !== 'paid' && tries++ < 8) timer = setTimeout(load, 2500);
    }).catch(() => setOrder(null));
    load();
    if (params.get('paid')) dispatch(cartActions.clearCart());
    return () => clearTimeout(timer);
  }, [id, token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!order) return;
    const key = `duffty_tracked_${order._id}`;
    const ok = order.payment.status === 'paid' || order.payment.method === 'bank_transfer';
    if (ok && !localStorage.getItem(key)) {
      localStorage.setItem(key, '1');
      track('Purchase', { value: order.total, orderId: order._id, orderNumber: order.number, items: order.items.map((i) => ({ id: i.sku, name: i.name, price: i.unitPrice, quantity: i.quantity })) });
    }
  }, [order]);

  if (order === undefined) return <Spinner full />;
  if (order === null) return <div className="container-xl py-5 text-center"><p>{t('common.error')}</p><Link to={link('')} className="btn btn-dark">{t('notFound.back')}</Link></div>;
  const b = order.bankDetails;
  return (
    <>
      <Seo title={t('order.thanks')} noindex />
      <div className="container-xl py-5" style={{ maxWidth: 860 }}>
        <div className="text-center mb-5">
          <div className="d-inline-grid bg-ink rounded-circle mb-3" style={{ width: 64, height: 64, placeItems: 'center' }}><Icon name="check" size={30} /></div>
          <h1 style={{ fontSize: 46 }}>{t('order.thanks')}</h1>
          <p className="mb-1">{t('order.number')}: <b>{order.number}</b></p>
          <p className="text-muted-2">{t('order.confirmationSent', order.email)}</p>
          {params.get('paid') && order.payment.status !== 'paid' && <p className="fs-7"><span className="spinner-border spinner-border-sm me-2" />{t('order.processing')}</p>}
        </div>
        {order.payment.method === 'bank_transfer' && order.payment.status !== 'paid' && b && (
          <div className="border border-dark p-4 mb-5">
            <h2 className="fs-3">{t('order.bankTitle')}</h2>
            <dl className="row mb-0 fs-7">
              <dt className="col-sm-4">{t('order.accountHolder')}</dt><dd className="col-sm-8">{b.accountHolder}</dd>
              <dt className="col-sm-4">IBAN</dt><dd className="col-sm-8">{b.iban}</dd>
              <dt className="col-sm-4">BIC</dt><dd className="col-sm-8">{b.bic}</dd>
              {b.bankName && <><dt className="col-sm-4">Bank</dt><dd className="col-sm-8">{b.bankName}</dd></>}
              <dt className="col-sm-4">{t('order.reference')}</dt><dd className="col-sm-8"><b>{order.number}</b></dd>
              <dt className="col-sm-4">{t('order.amount')}</dt><dd className="col-sm-8"><b>{money(order.total)}</b></dd>
            </dl>
          </div>
        )}
        <OrderSummary order={order} />
        <div className="text-center mt-5 d-flex gap-3 justify-content-center flex-wrap">
          <Link to={link('/shop')} className="btn btn-dark">{t('cart.continue')}</Link>
          {!customer && <Link to={`${link('/account')}?register=1&email=${encodeURIComponent(order.email)}`} className="btn btn-outline-dark">{t('order.createAccount')}</Link>}
        </div>
      </div>
    </>
  );
}
