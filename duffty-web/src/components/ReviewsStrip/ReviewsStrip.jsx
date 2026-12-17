import { Link } from 'react-router';
import { useI18n } from '@i18n/index.jsx';
import Stars from '@components/Stars/Stars.jsx';
import SectionTitle from '@components/SectionTitle/SectionTitle.jsx';
import styles from './ReviewsStrip.module.scss';
export default function ReviewsStrip({ reviews = [] }) {
  const { t, link } = useI18n();
  if (!reviews.length) return null;
  return (
    <section className="section">
      <div className="container-xl">
        <SectionTitle title={t('home.reviewsTitle')} />
        <div className={styles.grid}>
          {reviews.map((r) => (
            <figure key={r._id} className={styles.card}>
              <Stars value={r.rating} size={16} />
              {r.title && <h3>{r.title}</h3>}
              <blockquote>“{r.body}”</blockquote>
              <figcaption>
                <b>{r.name}</b>{r.verified && <span> · {t('reviews.verified')}</span>}
                {r.productId?.slug && <Link to={link(`/p/${r.productId.slug}`)}>DUFFTY {r.productId.name}</Link>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
