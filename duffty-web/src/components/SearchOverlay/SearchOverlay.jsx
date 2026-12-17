import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { uiActions } from '@store/uiSlice.js';
import { fetchProducts } from '@api/shop.js';
import { minVariant } from '@helpers/format.js';
import { track } from '@helpers/tracking.js';
import Icon from '@components/Icon/Icon.jsx';
import styles from './SearchOverlay.module.scss';

export default function SearchOverlay() {
  const { t, money, link } = useI18n();
  const open = useSelector((s) => s.ui.searchOpen);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const input = useRef(null);
  const close = () => dispatch(uiActions.setSearch(false));

  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); else { setQ(''); setItems([]); } }, [open]);
  useEffect(() => {
    if (q.trim().length < 2) { setItems([]); return undefined; }
    const id = setTimeout(() => fetchProducts({ search: q, limit: 6 }).then((r) => setItems(r.items)).catch(() => {}), 250);
    return () => clearTimeout(id);
  }, [q]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && close(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); });

  if (!open) return null;
  const submit = (e) => { e.preventDefault(); if (!q.trim()) return; track('Search', { query: q }); close(); navigate(`${link('/shop')}?search=${encodeURIComponent(q)}`); };
  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" onClick={close}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submit} className={styles.form}>
          <Icon name="search" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search.placeholder')} aria-label={t('nav.search')} />
          <button type="button" onClick={close} aria-label={t('common.close')} className={styles.x}><Icon name="x" /></button>
        </form>
        {q.length >= 2 && (
          <div className={styles.results}>
            {items.length === 0 && <p className="text-muted-2 m-0">{t('search.noResults')}</p>}
            {items.map((p) => (
              <Link key={p._id} to={link(`/p/${p.slug}`)} onClick={close} className={styles.result}>
                {p.images?.[0] && <img src={p.images[0].url} alt="" />}
                <span><b>DUFFTY {p.name}</b><br /><small className="text-muted-2">{money(minVariant(p)?.price)}</small></span>
              </Link>
            ))}
          </div>
        )}
        {q.length < 2 && (
          <div className={styles.popular}><span className="eyebrow fs-8">{t('search.popular')}</span>
            {['Oud', 'Vanille', 'Rose', 'Lavendel', 'Amber'].map((w) => <button key={w} type="button" onClick={() => setQ(w)}>{w}</button>)}
          </div>
        )}
      </div>
    </div>
  );
}
