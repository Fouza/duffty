// /account: login / register / forgot when logged out; orders + profile when logged in
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { doLogin, doRegister, authActions } from '@store/authSlice.js';
import { forgotPassword, fetchMyOrders, updateMe, changePassword } from '@api/account.js';
import Seo from '@components/Seo/Seo.jsx';
import Spinner from '@components/Spinner/Spinner.jsx';

function AuthForms() {
  const { t, lang, link } = useI18n();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('register') ? 'register' : 'login');
  const [f, setF] = useState({ email: params.get('email') || '', password: '', firstName: '', lastName: '', newsletter: false });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const after = () => { if (params.get('next') === 'checkout') navigate(link('/checkout')); };
  const submit = async (e) => {
    e.preventDefault(); setMsg(null); setBusy(true);
    try {
      if (mode === 'login') { await dispatch(doLogin({ email: f.email, password: f.password })).unwrap(); after(); }
      if (mode === 'register') { await dispatch(doRegister({ ...f, language: lang })).unwrap(); after(); }
      if (mode === 'forgot') { await forgotPassword({ email: f.email, language: lang }); setMsg({ ok: t('account.forgotSent') }); }
    } catch (err) {
      const m = err.message;
      setMsg({ error: m === 'invalid_credentials' ? t('account.invalid') : m === 'email_taken' ? t('account.taken') : m === 'password_too_short' ? t('account.short') : t('common.error') });
    }
    setBusy(false);
  };
  return (
    <div className="container-xl py-5" style={{ maxWidth: 480 }}>
      <h1 className="text-center mb-4" style={{ fontSize: 44 }}>{mode === 'forgot' ? t('account.forgotTitle') : mode === 'register' ? t('account.register') : t('account.login')}</h1>
      <form onSubmit={submit} className="d-grid gap-3">
        {mode === 'register' && <div className="row g-3"><div className="col-6"><label className="form-label">{t('account.firstName')}</label><input className="form-control" value={f.firstName} onChange={set('firstName')} autoComplete="given-name" /></div><div className="col-6"><label className="form-label">{t('account.lastName')}</label><input className="form-control" value={f.lastName} onChange={set('lastName')} autoComplete="family-name" /></div></div>}
        <div><label className="form-label">{t('account.email')}</label><input type="email" required className="form-control" value={f.email} onChange={set('email')} autoComplete="email" /></div>
        {mode !== 'forgot' && <div><label className="form-label">{t('account.password')}</label><input type="password" required minLength={mode === 'register' ? 8 : 1} className="form-control" value={f.password} onChange={set('password')} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />{mode === 'register' && <small className="text-muted-2">{t('account.passwordHint')}</small>}</div>}
        {mode === 'register' && <label className="d-flex gap-2 fs-7"><input type="checkbox" className="form-check-input" checked={f.newsletter} onChange={set('newsletter')} /> {t('checkout.newsletter')}</label>}
        {msg?.error && <p className="text-danger m-0 fs-7">{msg.error}</p>}
        {msg?.ok && <p className="m-0 fs-7 bg-paper p-3">{msg.ok}</p>}
        <button className="btn btn-dark" disabled={busy}>{mode === 'forgot' ? t('account.sendLink') : mode === 'register' ? t('account.register') : t('account.login')}</button>
      </form>
      <div className="text-center mt-4 fs-7 d-grid gap-2">
        {mode === 'login' && <><button type="button" className="btn-link-plain" onClick={() => setMode('forgot')}>{t('account.forgot')}</button><span>{t('account.noAccount')} <button type="button" className="btn-link-plain" onClick={() => setMode('register')}>{t('account.register')}</button></span></>}
        {mode !== 'login' && <span>{t('account.haveAccount')} <button type="button" className="btn-link-plain" onClick={() => setMode('login')}>{t('account.login')}</button></span>}
      </div>
    </div>
  );
}

function Dashboard({ customer }) {
  const { t, money, date, link, lang } = useI18n();
  const dispatch = useDispatch();
  const [orders, setOrders] = useState(null);
  const [tab, setTab] = useState('orders');
  const [p, setP] = useState({ firstName: customer.firstName || '', lastName: customer.lastName || '', phone: customer.phone || '', address: { street: '', zip: '', city: '', country: 'DE', ...(customer.address || {}) } });
  const [pw, setPw] = useState({ currentPassword: '', password: '' });
  const [msg, setMsg] = useState('');
  useEffect(() => { fetchMyOrders().then(setOrders).catch(() => setOrders([])); }, []);
  const saveProfile = async (e) => { e.preventDefault(); const c = await updateMe({ ...p, address: { ...p.address, firstName: p.firstName, lastName: p.lastName }, language: lang }); dispatch(authActions.setCustomer(c)); setMsg(t('account.saved')); };
  const savePw = async (e) => { e.preventDefault(); try { await changePassword(pw); setMsg(t('account.saved')); setPw({ currentPassword: '', password: '' }); } catch { setMsg(t('account.invalid')); } };
  const setA = (k) => (e) => setP({ ...p, address: { ...p.address, [k]: e.target.value } });
  return (
    <div className="container-xl py-5" style={{ maxWidth: 980 }}>
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <h1 className="m-0" style={{ fontSize: 44 }}>{t('account.welcome', customer.firstName)}</h1>
        <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => dispatch(authActions.logout())}>{t('account.logout')}</button>
      </div>
      <div className="d-flex gap-4 border-bottom mb-4">
        {['orders', 'profile'].map((k) => <button key={k} type="button" className="btn-link-plain py-2" style={{ textDecoration: tab === k ? 'underline' : 'none', fontWeight: tab === k ? 700 : 500 }} onClick={() => { setTab(k); setMsg(''); }}>{t(`account.${k}`)}</button>)}
      </div>
      {tab === 'orders' && (!orders ? <Spinner /> : orders.length === 0 ? <p>{t('account.noOrders')}</p> : (
        <div className="table-responsive"><table className="table align-middle">
          <thead><tr><th>{t('order.number')}</th><th>{t('account.date')}</th><th>{t('order.status')}</th><th className="text-end">{t('account.total')}</th><th /></tr></thead>
          <tbody>{orders.map((o) => <tr key={o._id}><td>{o.number}</td><td>{date(o.createdAt)}</td><td>{t(`order.statuses.${o.status}`)}</td><td className="text-end">{money(o.total)}</td><td className="text-end"><Link to={link(`/account/orders/${o._id}`)} className="text-decoration-underline">{t('account.view')}</Link></td></tr>)}</tbody>
        </table></div>
      ))}
      {tab === 'profile' && (
        <div className="row g-5">
          <form className="col-md-7 d-grid gap-3" onSubmit={saveProfile}>
            <div className="row g-3">
              <div className="col-6"><label className="form-label">{t('account.firstName')}</label><input className="form-control" value={p.firstName} onChange={(e) => setP({ ...p, firstName: e.target.value })} /></div>
              <div className="col-6"><label className="form-label">{t('account.lastName')}</label><input className="form-control" value={p.lastName} onChange={(e) => setP({ ...p, lastName: e.target.value })} /></div>
              <div className="col-12"><label className="form-label">{t('checkout.street')}</label><input className="form-control" value={p.address.street} onChange={setA('street')} /></div>
              <div className="col-4"><label className="form-label">{t('checkout.zip')}</label><input className="form-control" value={p.address.zip} onChange={setA('zip')} /></div>
              <div className="col-8"><label className="form-label">{t('checkout.city')}</label><input className="form-control" value={p.address.city} onChange={setA('city')} /></div>
              <div className="col-6"><label className="form-label">{t('checkout.country')}</label><input className="form-control" maxLength={2} value={p.address.country} onChange={setA('country')} /></div>
              <div className="col-6"><label className="form-label">{t('checkout.phone')}</label><input className="form-control" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
            </div>
            <div><button className="btn btn-dark">{t('common.save')}</button></div>
          </form>
          <form className="col-md-5 d-grid gap-3 align-content-start" onSubmit={savePw}>
            <h2 className="fs-4 m-0">{t('account.changePassword')}</h2>
            <div><label className="form-label">{t('account.currentPassword')}</label><input type="password" className="form-control" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
            <div><label className="form-label">{t('account.newPassword')}</label><input type="password" className="form-control" required minLength={8} value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} /></div>
            <div><button className="btn btn-outline-dark">{t('common.save')}</button></div>
          </form>
          {msg && <p className="bg-paper p-3 m-0">{msg}</p>}
        </div>
      )}
    </div>
  );
}

export default function Account() {
  const { t } = useI18n();
  const { customer, ready } = useSelector((s) => s.auth);
  return <><Seo title={t('account.title')} noindex />{!ready ? <Spinner full /> : customer ? <Dashboard customer={customer} /> : <AuthForms />}</>;
}
