import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateMe } from '@api/admin.js';
import { authActions } from '@store/authSlice.js';
import { notify } from '@store/notificationsSlice.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';

export default function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [f, setF] = useState({ firstName: user.firstName || '', lastName: user.lastName || '', currentPassword: '', password: '' });
  const save = async (e) => { e.preventDefault(); try { const u = await updateMe(f); dispatch(authActions.setUser(u)); setF({ ...f, currentPassword: '', password: '' }); dispatch(notify.toast('Profile saved')); } catch (err) { dispatch(notify.toast({ type: 'error', text: err.message })); } };
  return (
    <>
      <PageHeader title="My profile" subtitle={`${user.email} · ${user.roles.join(', ')}`} />
      <form className="card" style={{ maxWidth: 560 }} onSubmit={save}><div className="card-body row g-3">
        <div className="col-6"><label className="form-label">First name</label><input className="form-control" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} /></div>
        <div className="col-6"><label className="form-label">Last name</label><input className="form-control" value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} /></div>
        <div className="col-12"><hr className="my-1" /><b className="fs-7">Change password</b></div>
        <div className="col-6"><label className="form-label">Current password</label><input type="password" className="form-control" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} autoComplete="current-password" /></div>
        <div className="col-6"><label className="form-label">New password</label><input type="password" className="form-control" minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></div>
        <div className="col-12"><button className="btn btn-dark">Save</button></div>
      </div></form>
    </>
  );
}
