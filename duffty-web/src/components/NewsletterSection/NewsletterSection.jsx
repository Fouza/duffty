import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import NewsletterForm from '@components/NewsletterForm/NewsletterForm.jsx';
import styles from './NewsletterSection.module.scss';
export default function NewsletterSection() {
  const { t, tr } = useI18n();
  const nl = useSelector((s) => s.settings.data?.newsletter) || {};
  return (
    <section className={styles.wrap}>
      {nl.image && <div className={styles.flower} style={{ backgroundImage: `url(${nl.image})` }} />}
      <div className={`container-xl ${styles.inner}`}>
        <span className="eyebrow">{t('newsletter.eyebrow')}</span>
        <h2>{tr(nl.title)}</h2>
        <p>{tr(nl.text)}{tr(nl.welcomeOffer) && <><br /><b>{tr(nl.welcomeOffer)}</b></>}</p>
        <NewsletterForm source="footer" />
      </div>
    </section>
  );
}
