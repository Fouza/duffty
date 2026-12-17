import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { fmtDateTime } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import Modal from '@components/Modal/Modal.jsx';
import Toggle from '@components/Toggle/Toggle.jsx';

const ROLES = [['manager', 'Manager – products, prices, orders, customers, reviews, codes'], ['editor', 'Editor – product texts, homepage, pages'], ['admin', 'Admin – everything incl. settings & staff'], ['superadmin', 'Super admin – owner']];

export default function Staff() {
  const dispatch = useDispatch();
  const me = useSelector((s) => s.auth.user);
  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const load = () => adminApi.fetchUsers().then(setItems);
  useEffect(() => { load(); }, []);
  const save = async () => {
    try { const b = { ...edit }; if (!b.password) delete b.password; edit._id ? await adminApi.saveUser(edit._id, b) : await adminApi.createUser(b); setEdit(null); load(); dispatch(notify.toast('Saved')); } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); }
  };
  return (
    <>
      <PageHeader title="Staff accounts" subtitle="Give each person their own login with only the rights they need." actions={<button type="button" className="btn btn-sm btn-dark" onClick={() => setEdit({ email: '', firstName: '', lastName: '', password: '', roles: ['manager'], active: true })}>+ Invite</button>} />
      <div className="card"><div className="table-responsive"><table className="table table-hover">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Last login</th></tr></thead>
        <tbody>{items.map((u) => <tr key={u._id} onClick={() => setEdit({ ...u, password: '' })}><td className="fw-semibold">{u.firstName} {u.lastName}</td><td>{u.email}</td><td>{u.roles.join(', ')}</td><td>{u.active ? '✅' : '⛔'}</td><td className="fs-7">{fmtDateTime(u.lastLoginAt)}</td></tr>)}</tbody>
      </table></div></div>
      {edit && <Modal title={edit._id ? 'Edit account' : 'New staff account'} size="md" onClose={() => setEdit(null)} footer={<>{edit._id && edit._id !== me._id && <button type="button" className="btn btn-link text-danger me-auto" onClick={async () => { if (window.confirm('Delete this account?')) { await adminApi.deleteUser(edit._id); setEdit(null); load(); } }}>Delete</button>}<button type="button" className="btn btn-dark" onClick={save}>Save</button></>}>
        <div className="row g-2">
          <div className="col-6"><label className="form-label">First name</label><input className="form-control" value={edit.firstName || ''} onChange={(e) => setEdit({ ...edit, firstName: e.target.value })} /></div>
          <div className="col-6"><label className="form-label">Last name</label><input className="form-control" value={edit.lastName || ''} onChange={(e) => setEdit({ ...edit, lastName: e.target.value })} /></div>
          <div className="col-12"><label className="form-label">Email</label><input type="email" className="form-control" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></div>
          <div className="col-12"><label className="form-label">{edit._id ? 'New password (empty = unchanged)' : 'Password'}</label><input type="text" className="form-control" value={edit.password} onChange={(e) => setEdit({ ...edit, password: e.target.value })} minLength={8} /><div className="form-text">Min. 8 characters. Share it securely; they can change it under “Profile”.</div></div>
          <div className="col-12"><label className="form-label">Role</label>{ROLES.filter(([r]) => r !== 'superadmin' || me.roles.includes('superadmin')).map(([r, l]) => <div key={r} className="form-check"><input type="radio" className="form-check-input" id={r} checked={edit.roles[0] === r} onChange={() => setEdit({ ...edit, roles: [r] })} /><label htmlFor={r} className="form-check-label fs-7">{l}</label></div>)}</div>
          <div className="col-12 mt-2"><Toggle label="Active (can log in)" checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} /></div>
        </div>
      </Modal>}
    </>
  );
}
