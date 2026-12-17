import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { fetchMyOrder } from '@api/account.js';
import OrderSummary from '@components/OrderSummary/OrderSummary.jsx';
import Spinner from '@components/Spinner/Spinner.jsx';
import Seo from '@components/Seo/Seo.jsx';

export default function AccountOrder() {
  const { id } = useParams();
  const { t, link } = useI18n();
  const { customer, ready } = useSelector((s) => s.auth);
  const [order, setOrder] = useState(null);
  useEffect(() => { if (customer) fetchMyOrder(id).then(setOrder).catch(() => setOrder(false)); }, [id, customer]);
  if (ready && !customer) return <Navigate to={link('/account')} replace />;
  if (order === null) return <Spinner full />;
  if (!order) return <p className="container-xl py-5">{t('common.error')}</p>;
  return (
    <div className="container-xl py-5" style={{ maxWidth: 860 }}>
      <Seo title={order.number} noindex />
      <Link to={link('/account')} className="fs-7 text-decoration-underline">← {t('account.orders')}</Link>
      <h1 className="my-4" style={{ fontSize: 40 }}>{t('order.number')} {order.number}</h1>
      <OrderSummary order={order} />
    </div>
  );
}
