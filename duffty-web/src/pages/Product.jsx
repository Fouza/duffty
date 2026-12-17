import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { fetchProduct, fetchRelated } from '@api/shop.js';
import { cartActions } from '@store/cartSlice.js';
import { wishlistActions } from '@store/wishlistSlice.js';
import { defaultVariant, hasSale, pricePer100 } from '@helpers/format.js';
import { track } from '@helpers/tracking.js';
import Seo from '@components/Seo/Seo.jsx';
import Stars from '@components/Stars/Stars.jsx';
import Icon from '@components/Icon/Icon.jsx';
import Accordion from '@components/Accordion/Accordion.jsx';
import ScentPyramid from '@components/ScentPyramid/ScentPyramid.jsx';
import ScentProfile from '@components/ScentProfile/ScentProfile.jsx';
import ReviewsSection from '@components/ReviewsSection/ReviewsSection.jsx';
import ProductGrid from '@components/ProductGrid/ProductGrid.jsx';
import SectionTitle from '@components/SectionTitle/SectionTitle.jsx';
import PaymentIcons from '@components/PaymentIcons/PaymentIcons.jsx';
import Spinner from '@components/Spinner/Spinner.jsx';
import NotFound from './NotFound.jsx';
import styles from './Product.module.scss';

export default function Product() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const { t, tr, money, link, lang } = useI18n();
  const dispatch = useDispatch();
  const settings = useSelector((s) => s.settings.data);
  const wished = useSelector((s) => s.wishlist.slugs.includes(slug));
  const [p, setP] = useState(undefined);
  const [related, setRelated] = useState([]);
  const [variantId, setVariantId] = useState(null);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [sticky, setSticky] = useState(false);
  const buyRef = useRef(null);

  useEffect(() => {
    setP(undefined); setImg(0); setQty(1);
    fetchProduct(slug).then((prod) => {
      setP(prod);
      const fromUrl = prod.variants.find((v) => String(v.sizeMl) === params.get('size'));
      const v = fromUrl || defaultVariant(prod);
      setVariantId(v?._id);
      track('ViewContent', { value: v?.price, items: [{ id: v?.sku, name: prod.name, price: v?.price }] });
    }).catch(() => setP(null));
    fetchRelated(slug).then(setRelated).catch(() => setRelated([]));
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = buyRef.current; if (!el) return undefined;
    const obs = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    obs.observe(el); return () => obs.disconnect();
  }, [p]);

  if (p === undefined) return <Spinner full />;
  if (p === null) return <NotFound />;

  const v = p.variants.find((x) => x._id === variantId) || defaultVariant(p);
  const soldOut = !v || v.stock <= 0;
  const sale = hasSale(v);
  const free = settings?.shipping?.freeShippingThreshold;
  const faq = settings?.faq || [];
  const add = () => {
    if (soldOut) return;
    dispatch(cartActions.addItem({ productId: p._id, variantId: v._id, quantity: qty, name: p.name, slug: p.slug, sizeMl: v.sizeMl, price: v.price, image: p.images?.[0]?.url }));
    track('AddToCart', { value: v.price * qty, items: [{ id: v.sku, name: p.name, price: v.price, quantity: qty }] });
  };

  const origin = window.location.origin;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: `DUFFTY ${p.name} ${tr(p.subtitle)}`, brand: { '@type': 'Brand', name: 'DUFFTY Parfums' },
    image: p.images?.map((i) => i.url), description: tr(p.shortDescription), sku: v?.sku, ...(p.gtin ? { gtin13: p.gtin } : {}),
    ...(p.ratingCount ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.ratingAvg, reviewCount: p.ratingCount } } : {}),
    offers: p.variants.map((x) => ({ '@type': 'Offer', sku: x.sku, price: x.price.toFixed(2), priceCurrency: 'EUR', availability: x.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: `${origin}/${lang}/p/${p.slug}?size=${x.sizeMl}`, itemCondition: 'https://schema.org/NewCondition' })),
  };

  return (
    <>
      <Seo title={tr(p.seo?.title) || `${p.name} – ${tr(p.subtitle)}`} description={tr(p.seo?.description) || tr(p.shortDescription)} image={p.images?.[0]?.url} type="product" jsonLd={jsonLd} />
      <div className="container-xl pt-4">
        <div className="breadcrumbs mb-4"><Link to={link('')}>{t('nav.home')}</Link><span>/</span><Link to={link('/shop')}>{t('nav.shop')}</Link>{p.collectionIds?.[0] && <><span>/</span><Link to={link(`/collections/${p.collectionIds[0].slug}`)}>{tr(p.collectionIds[0].name)}</Link></>}<span>/</span>{p.name}</div>
        <div className="row g-5">
          <div className="col-lg-7">
            <div className={styles.gallery}>
              <div className={styles.thumbs}>
                {p.images?.map((im, k) => <button type="button" key={k} className={k === img ? styles.thumbOn : ''} onClick={() => setImg(k)} aria-label={`${k + 1}`}><img src={im.url} alt="" /></button>)}
              </div>
              <div className={styles.main}>
                {p.images?.[img] && <img src={p.images[img].url} alt={p.images[img].alt || `DUFFTY ${p.name}`} />}
                {p.images?.length > 1 && <>
                  <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => setImg((img - 1 + p.images.length) % p.images.length)} aria-label="previous"><Icon name="chevronLeft" /></button>
                  <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => setImg((img + 1) % p.images.length)} aria-label="next"><Icon name="chevronRight" /></button>
                </>}
                {(sale || p.badges?.[0]) && <span className={styles.badge}>{sale ? t('product.sale') : t(`product.${p.badges[0]}`)}</span>}
              </div>
            </div>
          </div>
          <div className="col-lg-5">
            <div className={styles.info}>
              <div className={styles.brand}>DUFFTY PARFUMS</div>
              <h1 className={styles.title}>{p.name}</h1>
              <div className={styles.sub}>{tr(p.subtitle)}{p.gender && <> · {t(`product.genders.${p.gender}`)}</>}</div>
              {p.ratingCount > 0 && <a href="#reviews" className={styles.rating}><Stars value={p.ratingAvg} size={15} /> <span>{p.ratingAvg.toFixed(1)} · {t('reviews.count', p.ratingCount)}</span></a>}
              <p className={styles.short}>{tr(p.shortDescription)}</p>

              <div className={styles.price}>
                <span>{money(v.price)}</span>
                {sale && <s>{money(v.compareAtPrice)}</s>}
                {sale && <em>−{Math.round((1 - v.price / v.compareAtPrice) * 100)} %</em>}
              </div>
              <div className={styles.tax}>{t('product.inclVat')}, <Link to={link('/page/versand')}>{t('product.plusShipping')}</Link> · {t('product.basePrice', money(pricePer100(v.price, v.sizeMl)))}</div>

              <div className={styles.label}>{t('product.size')}</div>
              <div className={styles.sizes} role="radiogroup" aria-label={t('product.size')}>
                {p.variants.map((x) => (
                  <button type="button" role="radio" aria-checked={x._id === v._id} key={x._id} className={`${x._id === v._id ? styles.sizeOn : ''} ${x.stock <= 0 ? styles.sizeOut : ''}`} onClick={() => { setVariantId(x._id); setQty(1); }}>
                    <b>{x.sizeMl} ml</b><small>{money(x.price)}</small>
                  </button>
                ))}
              </div>

              <div ref={buyRef} className={styles.buy}>
                <div className={styles.qty}>
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="-"><Icon name="minus" size={14} /></button>
                  <span>{qty}</span>
                  <button type="button" onClick={() => setQty(Math.min(v.stock || 1, qty + 1, 20))} aria-label="+"><Icon name="plus" size={14} /></button>
                </div>
                <button type="button" className={`btn btn-dark ${styles.add}`} onClick={add} disabled={soldOut}>{soldOut ? t('product.soldOut') : <>{t('product.addToCart')} · {money(v.price * qty)}</>}</button>
                <button type="button" className={`${styles.wish} ${wished ? styles.wished : ''}`} onClick={() => { dispatch(wishlistActions.toggle(p.slug)); if (!wished) track('AddToWishlist', { value: v.price, items: [{ id: v.sku, name: p.name, price: v.price }] }); }} aria-label={wished ? t('product.removeWishlist') : t('product.addWishlist')}><Icon name="heart" /></button>
              </div>
              <div className={styles.stock}>
                {!soldOut && (v.stock <= (p.lowStockThreshold || 5) ? <span className={styles.low}>● {t('product.lowStock', v.stock)}</span> : <span className={styles.ok}>● {t('product.inStock')}</span>)}
                {free > 0 && <span><Icon name="truck" size={16} /> {t('product.freeShippingFrom', money(free))}</span>}
              </div>
              <ul className={styles.trust}>
                <li><Icon name="lock" size={20} /> {t('product.securePayment')}</li>
                <li><Icon name="truck" size={20} /> {t('product.fastShipping')}</li>
                <li><Icon name="box" size={20} /> {t('product.returns')}</li>
                <li><Icon name="leaf" size={20} /> {t('product.vegan')}</li>
              </ul>
              <PaymentIcons />

              <div className="mt-4">
                <Accordion items={[
                  { id: 'description', title: t('product.description'), content: <div className="rich-text" dangerouslySetInnerHTML={{ __html: tr(p.description) }} /> },
                  { id: 'notes', title: t('product.notes'), content: <ScentPyramid notes={p.notes} /> },
                  { id: 'profile', title: t('product.profile'), content: <ScentProfile profile={p.profile} /> },
                  { id: 'shipping', title: t('product.shipping'), content: <p className="m-0">{t('product.shippingText')} <Link to={link('/page/versand')} className="text-decoration-underline">{t('common.learnMore')}</Link></p> },
                  faq.length ? { id: 'faq', title: t('product.faq'), content: <div>{faq.map((f, k) => <div key={k} className="mb-3"><b>{tr(f.question)}</b><p className="mb-0 text-muted-2">{tr(f.answer)}</p></div>)}</div> } : null,
                ]} defaultOpen="description" />
              </div>
            </div>
          </div>
        </div>

        <ReviewsSection product={p} />
      </div>

      {related.length > 0 && (
        <section className="section bg-paper">
          <div className="container-xl">
            <SectionTitle title={t('product.related')} />
            <ProductGrid products={related} />
          </div>
        </section>
      )}

      <div className={`${styles.stickyBar} ${sticky ? styles.stickyOn : ''}`} aria-hidden={!sticky}>
        <div className="container-xl d-flex align-items-center gap-3">
          {p.images?.[0] && <img src={p.images[0].url} alt="" />}
          <div className="flex-grow-1 min-w-0"><b>DUFFTY {p.name}</b><div className="fs-7 text-muted-2">{v.sizeMl} ml · {money(v.price)}</div></div>
          <button type="button" className="btn btn-dark" onClick={add} disabled={soldOut} tabIndex={sticky ? 0 : -1}>{soldOut ? t('product.soldOut') : t('product.addToCart')}</button>
        </div>
      </div>
    </>
  );
}
