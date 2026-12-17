// A field in DE / EN / FR. Flags show which languages are still empty.
import { useState } from 'react';
import RichText from '@components/RichText/RichText.jsx';
import styles from './LocalizedField.module.scss';

const LANGS = [['de', 'DE'], ['en', 'EN'], ['fr', 'FR']];

export default function LocalizedField({ label, value = {}, onChange, type = 'text', rows = 3, help, required, placeholder }) {
  const [lang, setLang] = useState('de');
  const v = value || {};
  const set = (text) => onChange({ ...v, [lang]: text });
  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between align-items-end mb-1">
        <label className="form-label m-0">{label}{required && ' *'}</label>
        <div className={styles.tabs}>
          {LANGS.map(([k, n]) => (
            <button key={k} type="button" className={`${k === lang ? styles.on : ''}`} onClick={() => setLang(k)} title={v[k] ? 'Filled' : 'Empty'}>
              {n}<span className={v[k] ? styles.ok : styles.empty} />
            </button>
          ))}
        </div>
      </div>
      {type === 'rich' && <RichText key={lang} value={v[lang] || ''} onChange={set} />}
      {type === 'textarea' && <textarea className="form-control" rows={rows} value={v[lang] || ''} onChange={(e) => set(e.target.value)} placeholder={placeholder} lang={lang} />}
      {type === 'text' && <input className="form-control" value={v[lang] || ''} onChange={(e) => set(e.target.value)} placeholder={placeholder} lang={lang} required={required && lang === 'de'} />}
      {help && <div className="form-text">{help}</div>}
    </div>
  );
}
