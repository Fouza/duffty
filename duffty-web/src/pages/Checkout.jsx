import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n, interpolate } from '@i18n/index.jsx';
import { cartActions, refreshQuote } from '@store/cartSlice.js';
import { placeOrder } from '@api/shop.js';
import { track, getMetaIds } from '@helpers/tracking.js';
import Seo from '@components/Seo/Seo.jsx';
import Icon from '@components/Icon/Icon.jsx';
import PaymentIcons from '@components/PaymentIcons/PaymentIcons.jsx';
import styles from './Checkout.module.scss';

const NO_METHODS = {};
const emptyAddress = { firstName: '', lastName: '', company: '', street: '', street2: '', zip: '', city: '', country: 'DE', phone: '' };

function AddressFields({ value, onChange, countries, t }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="row g-3">
      <div className="col-6"><label className="form-label">{t('checkout.firstName')} *</label><input className="form-control" required autoComplete="given-name" value={value.firstName} onChange={set('firstName')} /></div>
      <div className="col-6"><label className="form-label">{t('checkout.lastName')} *</label><input className="form-control" required autoComplete="family-name" value={value.lastName} onChange={set('lastName')} /></div>
      <div className="col-12"><label className="form-label">{t('checkout.company')}</label><input className="form-control" autoComplete="organization" value={value.company} onChange={set('company')} /></div>
      <div className="col-12"><label className="form-label">{t('checkout.street')} *</label><input className="form-control" required autoComplete="address-line1" value={value.street} onChange={set('street')} /></div>
      <div className="col-12"><label className="form-label">{t('checkout.street2')}</label><input className="form-control" autoComplete="address-line2" value={value.street2} onChange={set('street2')} /></div>
      <div className="col-4"><label className="form-label">{t('checkout.zip')} *</label><input className="form-control" required autoComplete="postal-code" value={value.zip} onChange={set('zip')} /></div>
      <div className="col-8"><label className="form-label">{t('checkout.city')} *</label><input className="form-control" required autoComplete="address-level2" value={value.city} onChange={set('city')} /></div>
      <div className="col-md-6"><label className="form-label">{t('checkout.country')} *</label>
        <select className="form-select" value={value.country} onChange={set('country')} autoComplete="country">{countries.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select></div>
      <div className="col-md-6"><label className="form-label">{t('checkout.phone')}</label><input className="form-control" type="tel" autoComplete="tel" value={value.phone} onChange={set('phone')} /></div>
    </div>
  );
}

export default function Checkout() {
  const { t, tr, money, link, lang, locale } = useI18n();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { items, quote, couponCode } = useSelector((s) => s.cart);
  const settings = useSelector((s) => s.settings.data);
  const customer = useSelector((s) => s.auth.customer);
  const [email, setEmail] = useState('');
  const [ship, setShip] = useState(emptyAddress);
  const [billingSame, setBillingSame] = useState(true);
  const [bill, setBill] = useState(emptyAddress);
  const [payment, setPayment] = useState(null);
  const [note, setNote] = useState('');
  const [terms, setTerms] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [couponInput, setCouponInput] = useState(couponCode);
  const [error, setError] = useState(params.get('cancelled') ? t('checkout.cancelled') : '');
  const [sending, setSending] = useState(false);

  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: 'region' });
    const codes = [...new Set((settings?.shipping?.zones || []).flatMap((z) => z.countries).filter((c) => c !== '*'))];
    return codes.map((c) => [c, names.of(c)]).sort((a, b) => (a[0] === 'DE' ? -1 : b[0] === 'DE' ? 1 : a[1].localeCompare(b[1])));
  }, [settings, locale]);
  const methods = settings?.payments || NO_METHODS;
  useEffect(() => { if (!payment) setPayment(methods.stripeEnabled ? 'stripe' : methods.bankTransferEnabled ? 'bank_transfer' : null); }, [methods, payment]);
  useEffect(() => { if (customer) { setEmail((e) => e || customer.email); if (customer.address?.street) setShip((s) => (s.street ? s : { ...emptyAddress, ...customer.address })); } }, [customer]);
  useEffect(() => { dispatch(cartActions.setCountry(ship.country)); if (items.length) dispatch(refreshQuote({ country: ship.country })); }, [ship.country, couponCode, items, dispatch]);
  useEffect(() => { if (items.length) track('InitiateCheckout', { value: quote?.totals?.total, items: items.map((i) => ({ id: i.variantId, name: i.name, price: i.price, quantity: i.quantity })) }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!items.length) return <div className="container-xl py-5 text-center"><p>{t('cart.empty')}</p><Link to={link('/shop')} className="btn btn-dark">{t('cart.continue')}</Link></div>;

  const totals = quote?.totals;
  const couponError = couponCode && quote && (quote.couponFound === false || totals?.couponError);
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!terms) { setError(t('checkout.errors.terms_not_accepted')); return; }
    setSending(true);
    try {
      const r = await placeOrder({
        email, items: items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
        shippingAddress: ship, billingAddress: billingSame ? undefined : bill, couponCode: couponError ? undefined : couponCode,
        paymentMethod: payment, customerNote: note, acceptTerms: terms, newsletter, language: lang, ...getMetaIds(),
      });
      if (r.redirectUrl) { setError(''); window.location.href = r.redirectUrl; return; }
      dispatch(cartActions.clearCart());
      navigate(`${link(`/order/${r.orderId}`)}?token=${r.token}`);
    } catch (err) {
      const code = err.body?.errorMessage;
      if (code === 'cart_changed') dispatch(refreshQuote({ country: ship.country }));
      setError(code === 'coupon_invalid' ? t(`checkout.couponReasons.${err.body.reason || 'invalid'}`) : t(`checkout.errors.${code}`) !== `checkout.errors.${code}` ? t(`checkout.errors.${code}`) : t('common.error'));
      setSending(false);
    }
  };

  return (
    <>
      <Seo title={t('checkout.title')} noindex />
      <div className="container-xl py-5">
        <h1 className={styles.h1}>{t('checkout.title')}</h1>
        <form onSubmit={submit} className="row g-5">
          <div className="col-lg-7">
            <section className={styles.block}>
              <div className="d-flex justify-content-between align-items-baseline"><h2>{t('checkout.contact')}</h2>{!customer && <span className="fs-7">{t('checkout.haveAccount')} <Link to={`${link('/account')}?next=checkout`} className="text-decoration-underline">{t('checkout.login')}</Link></span>}</div>
              <label className="form-label">{t('checkout.email')} *</label>
              <input type="email" className="form-control" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <label className={`form-check mt-3 ${styles.check}`}><input type="checkbox" className="form-check-input" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} /> <span className="fs-7">{t('checkout.newsletter')}</span></label>
            </section>
            <section className={styles.block}>
              <h2>{t('checkout.shippingAddress')}</h2>
              <AddressFields value={ship} onChange={setShip} countries={countries} t={t} />
              <label className={`form-check mt-3 ${styles.check}`}><input type="checkbox" className="form-check-input" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} /> <span className="fs-7">{t('checkout.billingSame')}</span></label>
              {!billingSame && <div className="mt-4"><h3 className="fs-5">{t('checkout.billingAddress')}</h3><AddressFields value={bill} onChange={setBill} countries={countries} t={t} /></div>}
            </section>
            <section className={styles.block}>
              <h2>{t('checkout.shippingMethod')}</h2>
              <div className={`${styles.option} ${styles.optionOn}`}><Icon name="truck" /><div className="flex-grow-1"><b>{totals?.shippingMethod?.name || 'DHL'}</b>{totals?.shippingMethod?.deliveryDays && <div className="fs-7 text-muted-2">{totals.shippingMethod.deliveryDays} {lang === 'de' ? 'Werktage' : lang === 'fr' ? 'jours ouvrés' : 'working days'}</div>}</div><b>{totals ? (totals.shipping ? money(totals.shipping) : t('cart.free')) : '–'}</b></div>
            </section>
            <section className={styles.block}>
              <h2>{t('checkout.payment')}</h2>
              {methods.stripeEnabled && (
                <label className={`${styles.option} ${payment === 'stripe' ? styles.optionOn : ''}`}>
                  <input type="radio" name="payment" className="form-check-input" checked={payment === 'stripe'} onChange={() => setPayment('stripe')} />
                  <div className="flex-grow-1"><b>{t('checkout.stripe')}</b><div className="fs-7 text-muted-2 mb-2">{t('checkout.stripeText')}</div><PaymentIcons /></div>
                </label>
              )}
              {methods.bankTransferEnabled && (
                <label className={`${styles.option} ${payment === 'bank_transfer' ? styles.optionOn : ''}`}>
                  <input type="radio" name="payment" className="form-check-input" checked={payment === 'bank_transfer'} onChange={() => setPayment('bank_transfer')} />
                  <div><b>{t('checkout.bank')}</b><div className="fs-7 text-muted-2">{t('checkout.bankText')}</div></div>
                </label>
              )}
              <label className="form-label mt-3">{t('checkout.note')}</label>
              <textarea className="form-control" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
            </section>
          </div>

          <div className="col-lg-5">
            <div className={styles.summary}>
              <h2>{t('checkout.summary')}</h2>
              <ul className={styles.items}>
                {(quote?.lines || []).map((l) => (
                  <li key={l.variantId}><div className={styles.thumb}>{l.image && <img src={l.image} alt="" />}<span>{l.quantity}</span></div><div className="flex-grow-1"><b>DUFFTY {l.name}</b><div className="fs-7 text-muted-2">{l.sizeMl} ml</div></div><b>{money(l.lineTotal)}</b></li>
                ))}
              </ul>
              {quote?.problems?.length > 0 && <p className="text-danger fs-7">{t('checkout.errors.cart_changed')} <Link to={link('/cart')} className="text-decoration-underline">{t('cart.viewCart')}</Link></p>}
              <div className={styles.coupon}>
                {couponCode && !couponError ? (
                  <div className="d-flex justify-content-between align-items-center w-100 fs-7"><span><Icon name="check" size={16} /> {t('checkout.couponApplied')}: <b>{couponCode}</b></span><button type="button" className="btn-link-plain" onClick={() => { dispatch(cartActions.setCoupon('')); setCouponInput(''); }}>{t('checkout.removeCoupon')}</button></div>
                ) : (
                  <>
                    <input className="form-control" placeholder={t('checkout.coupon')} value={couponInput} onChange={(e) => setCouponInput(e.target.value)} aria-label={t('checkout.coupon')} />
                    <button type="button" className="btn btn-outline-dark" onClick={() => dispatch(cartActions.setCoupon(couponInput))}>{t('checkout.applyCoupon')}</button>
                  </>
                )}
              </div>
              {couponError && <p className="text-danger fs-7 mt-2 mb-0">{t(`checkout.couponReasons.${totals?.couponError || 'invalid'}`)}</p>}
              <dl className={styles.totals}>
                <div><dt>{t('cart.subtotal')}</dt><dd>{money(totals?.subtotal)}</dd></div>
                {totals?.discount > 0 && <div><dt>{t('checkout.discount')}</dt><dd>−{money(totals.discount)}</dd></div>}
                <div><dt>{t('cart.shipping')}</dt><dd>{totals ? (totals.shipping ? money(totals.shipping) : t('cart.free')) : '–'}</dd></div>
                <div className={styles.grand}><dt>{t('cart.total')}</dt><dd>{money(totals?.total)}</dd></div>
              </dl>
              {totals && <p className="fs-8 text-muted-2">{t('checkout.vat', totals.vatRate, money(totals.vatAmount))}</p>}

              <label className={`form-check ${styles.check} ${styles.terms}`}>
                <input type="checkbox" className="form-check-input" checked={terms} onChange={(e) => setTerms(e.target.checked)} required />
                <span className="fs-7">{interpolate(t('checkout.terms'), {
                  agb: <Link to={link('/page/agb')} target="_blank" className="text-decoration-underline">{t('checkout.agb')}</Link>,
                  widerruf: <Link to={link('/page/widerruf')} target="_blank" className="text-decoration-underline">{t('checkout.widerruf')}</Link>,
                })}</span>
              </label>
              {error && <div className={styles.error} role="alert">{error}</div>}
              <button type="submit" className="btn btn-dark w-100 py-3" disabled={sending || !payment || !totals || quote?.problems?.length > 0}>
                {sending ? (payment === 'stripe' ? t('checkout.redirecting') : t('common.loading')) : t('checkout.placeOrder')}
              </button>
              <p className="fs-8 text-muted-2 text-center mt-2 mb-0"><Icon name="lock" size={13} /> {t('checkout.secure')}</p>
              {settings?.store?.email && <p className="fs-8 text-muted-2 text-center mt-1">{tr(settings.announcements?.[1])}</p>}
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
