import { useEffect } from 'react';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { refreshQuote } from '@store/cartSlice.js';
import { CartLines, FreeShippingBar } from '@components/CartDrawer/CartDrawer.jsx';
import Seo from '@components/Seo/Seo.jsx';
import Icon from '@components/Icon/Icon.jsx';
import PaymentIcons from '@components/PaymentIcons/PaymentIcons.jsx';

export default function Cart() {
  const { t, money, link } = useI18n();
  const dispatch = useDispatch();
  const { items, quote } = useSelector((s) => s.cart);
  useEffect(() => { if (items.length) dispatch(refreshQuote()); }, [items, dispatch]);
  const totals = quote?.totals;
  return (
    <>
      <Seo title={t('cart.title')} noindex />
      <div className="page-head"><h1>{t('cart.title')}</h1></div>
      <div className="container-xl pb-5" style={{ maxWidth: 1080 }}>
        {items.length === 0 ? (
          <div className="text-center py-5"><p>{t('cart.empty')}</p><Link to={link('/shop')} className="btn btn-dark">{t('cart.continue')}</Link></div>
        ) : (
          <div className="row g-5">
            <div className="col-lg-7"><CartLines /></div>
            <div className="col-lg-5">
              <div className="bg-paper p-4">
                {totals && <div className="mb-3"><FreeShippingBar totals={totals} /></div>}
                <div className="d-flex justify-content-between mb-2"><span>{t('cart.subtotal')}</span><b>{money(totals?.subtotal ?? 0)}</b></div>
                {totals?.discount > 0 && <div className="d-flex justify-content-between mb-2"><span>{t('checkout.discount')}</span><b>−{money(totals.discount)}</b></div>}
                <div className="d-flex justify-content-between mb-2"><span>{t('cart.shipping')} (DE)</span><b>{totals ? (totals.shipping ? money(totals.shipping) : t('cart.free')) : '–'}</b></div>
                <hr />
                <div className="d-flex justify-content-between fs-5 mb-1"><span>{t('cart.total')}</span><b>{money(totals?.total ?? 0)}</b></div>
                <p className="fs-8 text-muted-2">{totals && t('checkout.vat', totals.vatRate, money(totals.vatAmount))}</p>
                <Link to={link('/checkout')} className="btn btn-dark w-100 mb-3">{t('cart.checkout')} <Icon name="arrowRight" size={16} /></Link>
                <PaymentIcons />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
