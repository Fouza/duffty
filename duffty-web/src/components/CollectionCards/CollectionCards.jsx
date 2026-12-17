import { Link } from 'react-router';
import { useI18n } from '@i18n/index.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './CollectionCards.module.scss';
export default function CollectionCards({ collections = [] }) {
  const { tr, link } = useI18n();
  return (
    <div className={styles.grid}>
      {collections.map((c) => (
        <Link key={c._id} to={link(`/collections/${c.slug}`)} className={styles.card}>
          <div className={styles.img} style={{ backgroundImage: `url(${c.image})` }} />
          <div className={styles.label}><span dangerouslySetInnerHTML={{ __html: tr(c.name).replace(' ', '<br>') }} /> <Icon name="arrowRight" size={20} /></div>
        </Link>
      ))}
    </div>
  );
}
