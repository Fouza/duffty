import { useState } from 'react';
import { useI18n } from '@i18n/index.jsx';
import { subscribeNewsletter } from '@api/shop.js';
import { track } from '@helpers/tracking.js';
import Icon from '@components/Icon/Icon.jsx';
import styles from './NewsletterForm.module.scss';

export default function NewsletterForm({ source = 'footer', dark = true, onDone }) {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState('');
  const [state, setState] = useState(null); // null | 'sending' | 'sent' | 'already' | 'error'
  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      const r = await subscribeNewsletter({ email, language: lang, source });
      setState(r.needsConfirmation ? 'sent' : 'already');
      track('Lead', {});
      onDone?.();
    } catch { setState('error'); }
  };
  if (state === 'sent' || state === 'already') return <p className={styles.msg}><Icon name="check" size={18} /> {t(state === 'sent' ? 'newsletter.thanks' : 'newsletter.already')}</p>;
  return (
    <form onSubmit={submit} className={`${styles.form} ${dark ? styles.dark : styles.lightForm}`}>
      <label className={styles.field}>
        <Icon name="mail" size={20} />
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('newsletter.placeholder')} aria-label={t('newsletter.placeholder')} />
      </label>
      <button type="submit" className={`btn ${dark ? 'btn-light' : 'btn-dark'}`} disabled={state === 'sending'}>{t('newsletter.subscribe')} <Icon name="arrowRight" size={16} /></button>
      {state === 'error' && <p className="text-danger fs-7 w-100 m-0">{t('common.error')}</p>}
      <p className={styles.consent}>{t('newsletter.consent')}</p>
    </form>
  );
}
