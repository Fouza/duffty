import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { fetchProduct } from '@api/shop.js';
import ProductGrid from '@components/ProductGrid/ProductGrid.jsx';
import Seo from '@components/Seo/Seo.jsx';

export default function Wishlist() {
  const { t, link } = useI18n();
  const slugs = useSelector((s) => s.wishlist.slugs);
  const [products, setProducts] = useState(null);
  useEffect(() => { Promise.all(slugs.map((s) => fetchProduct(s).catch(() => null))).then((r) => setProducts(r.filter(Boolean))); }, [slugs]);
  return (
    <>
      <Seo title={t('wishlist.title')} noindex />
      <div className="page-head"><h1>{t('wishlist.title')}</h1></div>
      <div className="container-xl pb-5">
        {slugs.length === 0 ? <div className="text-center py-4"><p>{t('wishlist.empty')}</p><Link to={link('/shop')} className="btn btn-dark">{t('cart.continue')}</Link></div> : <ProductGrid products={products || []} loading={!products} />}
      </div>
    </>
  );
}
