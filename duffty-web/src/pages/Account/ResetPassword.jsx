import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useDispatch } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { doReset } from '@store/authSlice.js';
import Seo from '@components/Seo/Seo.jsx';

export default function ResetPassword() {
  const { t, link } = useI18n();
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { await dispatch(doReset({ token: params.get('token'), password })).unwrap(); navigate(link('/account')); } catch { setError(t('account.resetInvalid')); }
  };
  return (
    <div className="container-xl py-5" style={{ maxWidth: 480 }}>
      <Seo title={t('account.forgotTitle')} noindex />
      <h1 className="text-center mb-4" style={{ fontSize: 40 }}>{t('account.forgotTitle')}</h1>
      <form onSubmit={submit} className="d-grid gap-3">
        <div><label className="form-label">{t('account.newPassword')}</label><input type="password" className="form-control" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /><small className="text-muted-2">{t('account.passwordHint')}</small></div>
        {error && <p className="text-danger m-0">{error}</p>}
        <button className="btn btn-dark">{t('account.setPassword')}</button>
      </form>
    </div>
  );
}
