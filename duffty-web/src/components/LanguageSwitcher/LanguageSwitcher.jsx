import { useLocation, useNavigate } from 'react-router';
import { useI18n, LANGUAGES, LANGUAGE_NAMES } from '@i18n/index.jsx';
import { LANG_KEY } from '@i18n/detectLanguage.js';
import styles from './LanguageSwitcher.module.scss';

export default function LanguageSwitcher({ variant = 'inline' }) {
  const { lang } = useI18n();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const go = (l) => { localStorage.setItem(LANG_KEY, l); navigate(`/${l}${pathname.replace(/^\/(de|en|fr)/, '')}${search}`); };
  if (variant === 'select') {
    return (
      <select className={`form-select form-select-sm ${styles.select}`} value={lang} onChange={(e) => go(e.target.value)} aria-label="Language">
        {LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
      </select>
    );
  }
  return (
    <div className={styles.inline} role="group" aria-label="Language">
      {LANGUAGES.map((l) => <button key={l} type="button" onClick={() => go(l)} className={l === lang ? styles.on : ''} lang={l} title={LANGUAGE_NAMES[l]}>{l.toUpperCase()}</button>)}
    </div>
  );
}
