// /shop and /collections/:slug — filters are kept in the URL (shareable, SEO-friendly)
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { fetchProducts, fetchCollection } from '@api/shop.js';
import ProductGrid from '@components/ProductGrid/ProductGrid.jsx';
import Seo from '@components/Seo/Seo.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './Shop.module.scss';

const FILTERS = {
  gender: ['homme', 'femme', 'mixte'],
  family: ['woody', 'floral', 'oriental', 'fresh', 'spicy', 'powdery', 'gourmand', 'aromatic', 'aquatic', 'citrus'],
  season: ['spring', 'summer', 'autumn', 'winter'],
};
const LABEL_KEYS = { gender: 'genders', family: 'families', season: 'seasons' };

export default function Shop() {
  const { t, tr, link } = useI18n();
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const collections = useSelector((s) => s.settings.collections);
  const [collection, setCollection] = useState(null);
  const [data, setData] = useState(null);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => { setCollection(null); if (slug) fetchCollection(slug).then(setCollection).catch(() => setCollection({ notFound: true })); }, [slug]);
  const query = Object.fromEntries(params.entries());
  const key = `${slug || ''}|${params.toString()}|${collection?._id || ''}`;
  useEffect(() => {
    if (slug && !collection) return;
    setData(null);
    fetchProducts({ ...query, collectionId: collection?._id, limit: 48 }).then(setData).catch(() => setData({ items: [], total: 0 }));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = (k) => (params.get(k) || '').split(',').filter(Boolean);
  const toggle = (k, v) => {
    const cur = selected(k); const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    const p = new URLSearchParams(params); next.length ? p.set(k, next.join(',')) : p.delete(k); setParams(p, { replace: true });
  };
  const setParam = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }); };
  const activeCount = ['gender', 'family', 'season', 'intensity', 'maxPrice'].reduce((n, k) => n + selected(k).length, 0);
  const title = collection ? tr(collection.name) : params.get('search') ? `„${params.get('search')}“` : t('shop.title');

  const filters = (
    <div className={styles.filters}>
      {!slug && collections.length > 0 && (
        <div className={styles.group}><h3>{t('nav.collections')}</h3>
          {collections.map((c) => <Link key={c._id} to={link(`/collections/${c.slug}`)} className={styles.colLink}>{tr(c.name)}</Link>)}
        </div>
      )}
      {Object.entries(FILTERS).map(([k, values]) => (
        <div key={k} className={styles.group}>
          <h3>{t(`shop.${k}`)}</h3>
          {values.map((v) => (
            <label key={v} className={styles.check}>
              <input type="checkbox" className="form-check-input" checked={selected(k).includes(v)} onChange={() => toggle(k, v)} />
              <span>{t(`product.${LABEL_KEYS[k]}.${v}`)}</span>
            </label>
          ))}
        </div>
      ))}
      <div className={styles.group}>
        <h3>{t('shop.intensityMin')}</h3>
        <div className={styles.pills}>{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={params.get('intensity') === String(n) ? styles.pillOn : ''} onClick={() => setParam('intensity', params.get('intensity') === String(n) ? '' : String(n))}>{n}</button>)}</div>
      </div>
      <div className={styles.group}>
        <h3>{t('shop.price')}</h3>
        <div className={styles.pills}>{[50, 80, 100, 150].map((n) => <button type="button" key={n} className={params.get('maxPrice') === String(n) ? styles.pillOn : ''} onClick={() => setParam('maxPrice', params.get('maxPrice') === String(n) ? '' : String(n))}>≤ {n} €</button>)}</div>
      </div>
      {activeCount > 0 && <button type="button" className="btn-link-plain fs-7" onClick={() => setParams(params.get('search') ? { search: params.get('search') } : {}, { replace: true })}>{t('shop.clear')}</button>}
    </div>
  );

  return (
    <>
      <Seo title={title} description={collection ? tr(collection.seo?.description) || tr(collection.description) : undefined} image={collection?.image} />
      <div className="page-head bg-paper">
        <div className="container-xl">
          <div className="breadcrumbs"><Link to={link('')}>{t('nav.home')}</Link><span>/</span>{slug ? <><Link to={link('/shop')}>{t('nav.shop')}</Link><span>/</span>{title}</> : t('nav.shop')}</div>
          <h1>{title}</h1>
          {collection?.description && <p className="text-muted-2 mt-3 mb-0">{tr(collection.description)}</p>}
        </div>
      </div>
      <div className="container-xl py-5">
        <div className={styles.layout}>
          <aside className={styles.sidebar}>{filters}</aside>
          <div>
            <div className={styles.toolbar}>
              <button type="button" className={`btn btn-outline-dark btn-sm ${styles.filterBtn}`} onClick={() => setDrawer(true)}><Icon name="filter" size={16} /> {t('shop.filters')}{activeCount ? ` (${activeCount})` : ''}</button>
              <span className="fs-7 text-muted-2">{data ? t('shop.results', data.total) : ''}</span>
              <select className={`form-select form-select-sm ${styles.sort}`} value={params.get('sort') || 'default'} onChange={(e) => setParam('sort', e.target.value === 'default' ? '' : e.target.value)} aria-label={t('shop.sort')}>
                {Object.keys(t('shop.sorts')).map((k) => <option key={k} value={k}>{t(`shop.sorts.${k}`)}</option>)}
              </select>
            </div>
            {data && data.items.length === 0 ? <p className="py-5 text-center text-muted-2">{t('shop.empty')}</p> : <ProductGrid products={data?.items} loading={!data} columns={3} />}
          </div>
        </div>
      </div>
      {drawer && (
        <div className={styles.drawerWrap} onClick={() => setDrawer(false)}>
          <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3"><h2 className="m-0">{t('shop.filters')}</h2><button type="button" className="btn-link-plain" onClick={() => setDrawer(false)} aria-label={t('common.close')}><Icon name="x" /></button></div>
            {filters}
            <button type="button" className="btn btn-dark w-100 mt-4" onClick={() => setDrawer(false)}>{t('shop.apply')}{data ? ` (${data.total})` : ''}</button>
          </div>
        </div>
      )}
    </>
  );
}
