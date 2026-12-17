import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { getConsent, onConsentChange } from '@helpers/consent.js';
import NewsletterForm from '@components/NewsletterForm/NewsletterForm.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './NewsletterPopup.module.scss';

const KEY = 'duffty_nl_popup';
// Shown once, after the cookie choice and the delay set in the back office
export default function NewsletterPopup() {
  const { t, tr } = useI18n();
  const nl = useSelector((s) => s.settings.data?.newsletter);
  const [open, setOpen] = useState(false);
  const [hasConsent, setHasConsent] = useState(!!getConsent());
  useEffect(() => onConsentChange(() => setHasConsent(true)), []);
  useEffect(() => {
    if (!nl?.popupEnabled || !hasConsent || localStorage.getItem(KEY)) return undefined;
    const id = setTimeout(() => setOpen(true), (nl.popupDelaySeconds || 12) * 1000);
    return () => clearTimeout(id);
  }, [nl, hasConsent]);
  const close = () => { localStorage.setItem(KEY, String(Date.now())); setOpen(false); };
  if (!open) return null;
  return (
    <div className={styles.overlay} onClick={close}>
      <div className={styles.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles.x} onClick={close} aria-label={t('common.close')}><Icon name="x" /></button>
        {nl.image && <div className={styles.img} style={{ backgroundImage: `url(${nl.image})` }} />}
        <div className={styles.body}>
          <span className="eyebrow fs-8">{t('newsletter.eyebrow')}</span>
          <h2>{tr(nl.welcomeOffer) || tr(nl.title)}</h2>
          <p>{tr(nl.text)}</p>
          <NewsletterForm source="popup" dark={false} onDone={() => localStorage.setItem(KEY, 'subscribed')} />
          <button type="button" className="btn-link-plain fs-7 mt-3 text-muted-2" onClick={close}>{t('newsletter.popupNo')}</button>
        </div>
      </div>
    </div>
  );
}
