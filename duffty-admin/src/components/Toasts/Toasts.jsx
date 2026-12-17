import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { notify } from '@store/notificationsSlice.js';

function Toast({ t }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => { const id = setTimeout(() => dispatch(notify.dismiss(t.id)), t.link ? 9000 : 3500); return () => clearTimeout(id); }, [t, dispatch]);
  return (
    <div className={`toast show align-items-center border-0 text-bg-${t.type === 'error' ? 'danger' : 'dark'} mb-2`} role="status" style={{ cursor: t.link ? 'pointer' : 'default' }} onClick={() => { if (t.link) navigate(t.link); dispatch(notify.dismiss(t.id)); }}>
      <div className="d-flex"><div className="toast-body">{t.text}</div><button type="button" className="btn-close btn-close-white me-2 m-auto" aria-label="Close" /></div>
    </div>
  );
}
export default function Toasts() {
  const toasts = useSelector((s) => s.notifications.toasts);
  return <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 2000 }}>{toasts.map((t) => <Toast key={t.id} t={t} />)}</div>;
}
