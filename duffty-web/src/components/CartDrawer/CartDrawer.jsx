import { useEffect } from 'react';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { cartActions, refreshQuote } from '@store/cartSlice.js';
import Icon from '@components/Icon/Icon.jsx';
import styles from './CartDrawer.module.scss';

export function FreeShippingBar({ totals }) {
  const { t, money } = useI18n();
  if (!totals?.freeShippingThreshold) return null;
  const left = totals.amountToFreeShipping;
  const pct = Math.min(100, ((totals.subtotal - totals.discount) / totals.freeShippingThreshold) * 100);
  return (
    <div className={styles.free}>
      <p>{left > 0 ? t('cart.toFree', money(left)) : <><Icon name="check" size={16} /> {t('cart.freeReached')}</>}</p>
      <div className={styles.track}><div style={{ width: `${left > 0 ? pct : 100}%` }} /></div>
    </div>
  );
}

export function CartLines({ compact }) {
  const { t, money, link } = useI18n();
  const dispatch = useDispatch();
  const { items, quote } = useSelector((s) => s.cart);
  const problem = (variantId) => quote?.problems?.find((p) => p.variantId === variantId);
  return (
    <ul className={styles.lines}>
      {items.map((i) => {
        const pr = problem(i.variantId);
        const line = quote?.lines?.find((l) => l.variantId === i.variantId);
        return (
          <li key={i.variantId} className={styles.line}>
            <Link to={link(`/p/${i.slug}`)} onClick={() => dispatch(cartActions.closeDrawer())}>{i.image && <img src={i.image} alt="" />}</Link>
            <div className={styles.info}>
              <div className={styles.name}>DUFFTY {i.name}</div>
              <div className="fs-7 text-muted-2">Eau de Parfum · {i.sizeMl} ml</div>
              {pr && <div className="fs-7 text-danger">{pr.problem === 'out_of_stock' && pr.available > 0 ? t('cart.onlyLeft', pr.available) : t('cart.outOfStock')}</div>}
              <div className={styles.qtyRow}>
                <div className={styles.qty}>
                  <button type="button" onClick={() => dispatch(cartActions.setQuantity({ variantId: i.variantId, quantity: i.quantity - 1 }))} aria-label="-"><Icon name="minus" size={14} /></button>
                  <span>{i.quantity}</span>
                  <button type="button" onClick={() => dispatch(cartActions.setQuantity({ variantId: i.variantId, quantity: i.quantity + 1 }))} aria-label="+"><Icon name="plus" size={14} /></button>
                </div>
                {!compact && <button type="button" className="btn-link-plain fs-7" onClick={() => dispatch(cartActions.removeItem(i.variantId))}>{t('cart.remove')}</button>}
              </div>
            </div>
            <div className={styles.lineRight}>
              <b>{money(line ? line.lineTotal : i.price * i.quantity)}</b>
              {compact && <button type="button" className={styles.trash} onClick={() => dispatch(cartActions.removeItem(i.variantId))} aria-label={t('cart.remove')}><Icon name="trash" size={16} /></button>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function CartDrawer() {
  const { t, money, link } = useI18n();
  const dispatch = useDispatch();
  const { items, drawerOpen, quote, couponCode } = useSelector((s) => s.cart);
  const close = () => dispatch(cartActions.closeDrawer());
  const key = items.map((i) => `${i.variantId}:${i.quantity}`).join(',');

  useEffect(() => { if (items.length) dispatch(refreshQuote()); }, [key, couponCode, dispatch]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.body.style.overflow = drawerOpen ? 'hidden' : ''; const k = (e) => e.key === 'Escape' && close(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [drawerOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const totals = quote?.totals;
  return (
    <>
      <div className={`${styles.backdrop} ${drawerOpen ? styles.show : ''}`} onClick={close} />
      <aside className={`${styles.drawer} ${drawerOpen ? styles.open : ''}`} aria-hidden={!drawerOpen} aria-label={t('cart.title')}>
        <div className={styles.head}>
          <h2>{t('cart.title')} <span>({items.reduce((n, i) => n + i.quantity, 0)})</span></h2>
          <button type="button" onClick={close} aria-label={t('common.close')}><Icon name="x" /></button>
        </div>
        {items.length === 0 ? (
          <div className={styles.empty}>
            <Icon name="bag" size={48} stroke={1} />
            <p>{t('cart.empty')}</p>
            <Link to={link('/shop')} className="btn btn-dark" onClick={close}>{t('cart.continue')}</Link>
          </div>
        ) : (
          <>
            {totals && <FreeShippingBar totals={totals} />}
            <div className={styles.scroll}><CartLines compact /></div>
            <div className={styles.foot}>
              <div className={styles.sum}><span>{t('cart.subtotal')}</span><b>{money(totals ? totals.subtotal - totals.discount : items.reduce((s, i) => s + i.price * i.quantity, 0))}</b></div>
              <p className="fs-8 text-muted-2 mb-3">{t('cart.taxNote')}</p>
              <Link to={link('/checkout')} className="btn btn-dark w-100 mb-2" onClick={close}>{t('cart.checkout')} <Icon name="arrowRight" size={16} /></Link>
              <Link to={link('/cart')} className="btn btn-outline-dark w-100" onClick={close}>{t('cart.viewCart')}</Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
