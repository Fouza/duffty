import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { cartActions } from '@store/cartSlice.js';
import { wishlistActions } from '@store/wishlistSlice.js';
import { defaultVariant, minVariant, isSoldOut, hasSale } from '@helpers/format.js';
import { track } from '@helpers/tracking.js';
import Stars from '@components/Stars/Stars.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './ProductCard.module.scss';

export default function ProductCard({ product: p }) {
  const { t, tr, money, link } = useI18n();
  const dispatch = useDispatch();
  const wished = useSelector((s) => s.wishlist.slugs.includes(p.slug));
  const v = defaultVariant(p);
  const from = minVariant(p);
  const soldOut = isSoldOut(p);
  const multi = p.variants?.length > 1;
  const sale = hasSale(v);
  const showFrom = multi && from.price < v.price;
  const badge = soldOut ? t('product.soldOut') : sale ? t('product.sale') : p.badges?.[0] ? t(`product.${p.badges[0]}`) : null;

  const add = () => {
    const variant = v.stock > 0 ? v : p.variants.find((x) => x.stock > 0);
    if (!variant) return;
    dispatch(cartActions.addItem({ productId: p._id, variantId: variant._id, quantity: 1, name: p.name, slug: p.slug, sizeMl: variant.sizeMl, price: variant.price, image: p.images?.[0]?.url }));
    track('AddToCart', { value: variant.price, items: [{ id: variant.sku, name: p.name, price: variant.price, quantity: 1 }] });
  };

  return (
    <article className={styles.card}>
      <Link to={link(`/p/${p.slug}`)} className={styles.media}>
        {p.images?.[0] && <img src={p.images[0].url} alt={p.images[0].alt || p.name} loading="lazy" className={styles.img} />}
        {p.images?.[1] && <img src={p.images[1].url} alt="" loading="lazy" className={styles.img2} aria-hidden="true" />}
        {badge && <span className={`${styles.badge} ${soldOut ? styles.badgeMuted : ''}`}>{badge}</span>}
      </Link>
      <button type="button" className={`${styles.wish} ${wished ? styles.wished : ''}`} onClick={() => dispatch(wishlistActions.toggle(p.slug))} aria-label={wished ? t('product.removeWishlist') : t('product.addWishlist')}>
        <Icon name="heart" size={18} />
      </button>
      <div className={styles.body}>
        <Link to={link(`/p/${p.slug}`)}>
          <div className={styles.brand}>DUFFTY</div>
          <h3 className={styles.name}>{p.name}</h3>
        </Link>
        <div className={styles.sub}>{tr(p.subtitle) || 'Eau de Parfum'}</div>
        {p.ratingCount > 0 && <div className="mt-2"><Stars value={p.ratingAvg} count={p.ratingCount} /></div>}
        <div className={styles.price}>
          {showFrom ? <span>{t('product.from')} {money(from.price)}</span> : <>{sale && <s className={styles.old}>{money(v.compareAtPrice)}</s>}<span>{money(v.price)}</span></>}
        </div>
        <button type="button" className={`btn btn-dark w-100 ${styles.add}`} onClick={add} disabled={soldOut}>
          {soldOut ? t('product.soldOut') : t('product.addToCart')}
        </button>
      </div>
    </article>
  );
}
