import { Link } from 'react-router';
import { useI18n } from '@i18n/index.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './UniverseSection.module.scss';
export default function UniverseSection({ data }) {
  const { tr, link } = useI18n();
  if (!data?.title) return null;
  return (
    <section className={styles.wrap}>
      <div className={styles.image} style={{ backgroundImage: `url(${data.image})` }} role="img" aria-label="DUFFTY" />
      <div className={styles.text}>
        <span className="eyebrow">{tr(data.eyebrow)}</span>
        <h2>{tr(data.title)}</h2>
        <p>{tr(data.text)}</p>
        {tr(data.ctaLabel) && <Link to={link(data.ctaLink || '/page/ueber-uns')} className="btn btn-outline-dark">{tr(data.ctaLabel)} <Icon name="arrowRight" size={16} /></Link>}
      </div>
    </section>
  );
}
