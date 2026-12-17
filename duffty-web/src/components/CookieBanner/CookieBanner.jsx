import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { getConsent, setConsent } from '@helpers/consent.js';
import { uiActions } from '@store/uiSlice.js';
import styles from './CookieBanner.module.scss';

// GDPR / TTDSG: nothing except necessary storage before the visitor decides. "Reject" is as visible as "Accept".
export default function CookieBanner() {
  const { t, link } = useI18n();
  const dispatch = useDispatch();
  const reopen = useSelector((s) => s.ui.cookieSettingsOpen);
  const [visible, setVisible] = useState(() => !getConsent());
  const [details, setDetails] = useState(false);
  const [choice, setChoice] = useState(() => getConsent() || { statistics: false, marketing: false });

  useEffect(() => { if (reopen) { setChoice(getConsent() || { statistics: false, marketing: false }); setDetails(true); setVisible(true); } }, [reopen]);
  const save = (c) => { setConsent(c); setVisible(false); setDetails(false); dispatch(uiActions.setCookieSettings(false)); };
  if (!visible) return null;

  return (
    <div className={styles.wrap} role="dialog" aria-modal="false" aria-labelledby="cookie-title">
      <div className={styles.box}>
        <h2 id="cookie-title" className={styles.title}>{t('cookies.title')}</h2>
        <p className={styles.text}>{t('cookies.text')} <Link to={link('/page/datenschutz')}>{t('cookies.privacy')}</Link></p>
        {details && (
          <div className={styles.options}>
            {[['necessary', true], ['statistics'], ['marketing']].map(([k, locked]) => (
              <label key={k} className={styles.option}>
                <input type="checkbox" className="form-check-input" checked={locked || !!choice[k]} disabled={locked} onChange={(e) => setChoice((c) => ({ ...c, [k]: e.target.checked }))} />
                <span><b>{t(`cookies.${k}`)}</b><br /><small>{t(`cookies.${k}Text`)}</small></span>
              </label>
            ))}
          </div>
        )}
        <div className={styles.buttons}>
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => save({ statistics: false, marketing: false })}>{t('cookies.necessaryOnly')}</button>
          {details
            ? <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => save(choice)}>{t('cookies.save')}</button>
            : <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setDetails(true)}>{t('cookies.settings')}</button>}
          <button type="button" className="btn btn-dark btn-sm" onClick={() => save({ statistics: true, marketing: true })}>{t('cookies.acceptAll')}</button>
        </div>
      </div>
    </div>
  );
}
