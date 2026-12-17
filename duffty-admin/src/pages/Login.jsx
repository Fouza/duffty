import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { doLogin } from '@store/authSlice.js';
import { forgotPassword, resetPassword } from '@api/admin.js';

function Shell({ children }) {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: '#0b0b0b' }}>
      <div className="bg-white p-4 p-md-5 rounded-3 shadow" style={{ width: 420, maxWidth: '92vw' }}>
        <div className="text-center mb-4"><div className="font-display" style={{ fontSize: 40, letterSpacing: 4, lineHeight: 1 }}>DUFFTY</div><div className="fs-8 text-muted-2" style={{ letterSpacing: 6 }}>BACK OFFICE</div></div>
        {children}
      </div>
    </div>
  );
}

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();
  const user = useSelector((s) => s.auth.user);
  const [f, setF] = useState({ email: '', password: '' });
  const [mode, setMode] = useState('login');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={state?.from || '/'} replace />;
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    try {
      if (mode === 'login') { await dispatch(doLogin(f)).unwrap(); navigate(state?.from || '/'); }
      else { await forgotPassword({ email: f.email }); setMsg('If this account exists, a reset link has been emailed.'); }
    } catch (err) { setMsg(err.message || 'Login failed'); }
    setBusy(false);
  };
  return (
    <Shell>
      <form onSubmit={submit} className="d-grid gap-3">
        <div><label className="form-label">Email</label><input type="email" className="form-control" required autoFocus value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="username" /></div>
        {mode === 'login' && <div><label className="form-label">Password</label><input type="password" className="form-control" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></div>}
        {msg && <div className="alert alert-secondary py-2 fs-7 m-0">{msg}</div>}
        <button className="btn btn-dark py-2" disabled={busy}>{mode === 'login' ? 'Log in' : 'Send reset link'}</button>
        <button type="button" className="btn btn-link btn-sm text-muted-2" onClick={() => { setMode(mode === 'login' ? 'forgot' : 'login'); setMsg(''); }}>{mode === 'login' ? 'Forgot password?' : '← Back to login'}</button>
      </form>
    </Shell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const submit = async (e) => { e.preventDefault(); try { await resetPassword({ token: params.get('token'), password }); navigate('/login'); } catch (err) { setMsg(err.message); } };
  return (
    <Shell>
      <form onSubmit={submit} className="d-grid gap-3">
        <div><label className="form-label">New password</label><input type="password" minLength={8} className="form-control" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /><div className="form-text">At least 8 characters</div></div>
        {msg && <div className="alert alert-danger py-2 fs-7 m-0">{msg}</div>}
        <button className="btn btn-dark">Save password</button>
      </form>
    </Shell>
  );
}
