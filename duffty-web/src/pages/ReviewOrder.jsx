// Linked from the review-request email: lets the buyer review each product (verified)
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { useI18n } from '@i18n/index.jsx';
import { fetchPublicOrder } from '@api/shop.js';
import { ReviewForm } from '@components/ReviewsSection/ReviewsSection.jsx';
import Spinner from '@components/Spinner/Spinner.jsx';
import Seo from '@components/Seo/Seo.jsx';

export default function ReviewOrder() {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const token = params.get('token');
  const { t } = useI18n();
  const [order, setOrder] = useState(undefined);
  useEffect(() => { fetchPublicOrder(orderId, token).then(setOrder).catch(() => setOrder(null)); }, [orderId, token]);
  if (order === undefined) return <Spinner full />;
  if (!order) return <p className="container-xl py-5">{t('common.error')}</p>;
  const unique = [...new Map(order.items.map((i) => [String(i.productId), i])).values()];
  return (
    <div className="container-xl py-5" style={{ maxWidth: 820 }}>
      <Seo title={t('review.title')} noindex />
      <h1 style={{ fontSize: 44 }}>{t('review.title')}</h1>
      <p className="text-muted-2">{t('review.text')}</p>
      {unique.map((i) => (
        <div key={i.productId} className="my-5">
          <div className="d-flex gap-3 align-items-center mb-3">{i.image && <img src={i.image} alt="" width={64} height={64} style={{ objectFit: 'cover' }} />}<h2 className="fs-3 m-0">DUFFTY {i.name}</h2></div>
          <ReviewForm productId={i.productId} orderId={order._id} orderToken={token} defaultName={`${order.shippingAddress?.firstName || ''} ${(order.shippingAddress?.lastName || '').slice(0, 1)}.`.trim()} />
        </div>
      ))}
    </div>
  );
}
