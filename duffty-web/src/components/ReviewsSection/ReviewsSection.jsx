import { useEffect, useState } from 'react';
import { useI18n } from '@i18n/index.jsx';
import { fetchReviews, postReview } from '@api/shop.js';
import Stars from '@components/Stars/Stars.jsx';
import styles from './ReviewsSection.module.scss';

export function ReviewForm({ productId, orderId, orderToken, defaultName = '', onDone }) {
  const { t, lang } = useI18n();
  const [f, setF] = useState({ name: defaultName, email: '', rating: 5, title: '', body: '' });
  const [state, setState] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setState('sending');
    try { await postReview(productId, { ...f, language: lang, orderId, orderToken }); setState('done'); onDone?.(); } catch { setState('error'); }
  };
  if (state === 'done') return <p className={styles.thanks}>{t('reviews.thanks')}</p>;
  return (
    <form onSubmit={submit} className={styles.form}>
      <div><label className="form-label">{t('reviews.rating')}</label><div><Stars value={f.rating} onChange={(rating) => setF({ ...f, rating })} /></div></div>
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label">{t('reviews.name')}</label><input className="form-control" required maxLength={60} value={f.name} onChange={set('name')} /></div>
        {!orderId && <div className="col-md-6"><label className="form-label">{t('reviews.email')}</label><input type="email" className="form-control" value={f.email} onChange={set('email')} /></div>}
      </div>
      <div><label className="form-label">{t('reviews.titleField')}</label><input className="form-control" maxLength={120} value={f.title} onChange={set('title')} /></div>
      <div><label className="form-label">{t('reviews.body')}</label><textarea className="form-control" rows={4} required maxLength={3000} value={f.body} onChange={set('body')} /></div>
      {state === 'error' && <p className="text-danger fs-7 m-0">{t('common.error')}</p>}
      <div><button className="btn btn-dark" disabled={state === 'sending'}>{t('reviews.send')}</button></div>
    </form>
  );
}

export default function ReviewsSection({ product }) {
  const { t, date } = useI18n();
  const [data, setData] = useState(null);
  const [items, setItems] = useState([]);
  const [q, setQ] = useState({ sort: 'latest', rating: '', page: 1 });
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    fetchReviews(product._id, { ...q, limit: 6 }).then((r) => { setData(r); setItems((prev) => (q.page === 1 ? r.items : [...prev, ...r.items])); }).catch(() => {});
  }, [product._id, q]);

  const total = data?.histogram?.reduce((n, h) => n + h.count, 0) || 0;
  return (
    <section id="reviews" className={styles.wrap}>
      <div className="row g-5">
        <div className="col-lg-4">
          <h2 className={styles.h}>{t('reviews.title')}</h2>
          <div className={styles.score}><span>{product.ratingAvg ? product.ratingAvg.toFixed(1) : '–'}</span><div><Stars value={product.ratingAvg} size={18} /><div className="fs-7 text-muted-2">{t('reviews.count', product.ratingCount)}</div></div></div>
          <ul className={styles.hist}>
            {data?.histogram?.map((h) => (
              <li key={h.rating}>
                <button type="button" onClick={() => setQ({ ...q, rating: q.rating === h.rating ? '' : h.rating, page: 1 })} className={q.rating === h.rating ? styles.histOn : ''}>
                  <span>{h.rating} ★</span><div className={styles.histBar}><div style={{ width: `${total ? (h.count / total) * 100 : 0}%` }} /></div><span>{h.count}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-outline-dark w-100" onClick={() => setWriting(!writing)}>{t('reviews.write')}</button>
        </div>
        <div className="col-lg-8">
          {writing && <div className="mb-5"><ReviewForm productId={product._id} onDone={() => setWriting(true)} /></div>}
          <div className={styles.toolbar}>
            <select className="form-select form-select-sm w-auto" value={q.sort} onChange={(e) => setQ({ ...q, sort: e.target.value, page: 1 })} aria-label={t('reviews.sort')}>
              {['latest', 'highest', 'lowest'].map((s) => <option key={s} value={s}>{t(`reviews.${s}`)}</option>)}
            </select>
            {q.rating && <button type="button" className="btn-link-plain fs-7" onClick={() => setQ({ ...q, rating: '', page: 1 })}>{t('reviews.all')}</button>}
          </div>
          {data && items.length === 0 && <p className="text-muted-2">{t('reviews.none')}</p>}
          {items.map((r) => (
            <article key={r._id} className={styles.review}>
              <div className="d-flex justify-content-between flex-wrap gap-2"><Stars value={r.rating} /><span className="fs-8 text-muted-2">{date(r.createdAt)}</span></div>
              {r.title && <h3>{r.title}</h3>}
              <p>{r.body}</p>
              <div className="fs-7"><b>{r.name}</b>{r.verified && <span className="text-muted-2"> · ✓ {t('reviews.verified')}</span>}</div>
              {r.reply && <div className={styles.reply}><b>{t('reviews.reply')}</b><p className="m-0">{r.reply}</p></div>}
            </article>
          ))}
          {data && data.page < data.pages && <button type="button" className="btn btn-outline-dark mt-3" onClick={() => setQ({ ...q, page: q.page + 1 })}>{t('reviews.loadMore')}</button>}
        </div>
      </div>
    </section>
  );
}
