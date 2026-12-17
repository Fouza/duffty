import { useEffect, useState } from 'react';
import * as adminApi from '@api/admin.js';
import { fmtDateTime } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import { Badge } from '@components/StatusBadge/StatusBadge.jsx';

export default function Messages() {
  const [status, setStatus] = useState('new');
  const [items, setItems] = useState([]);
  const load = () => adminApi.fetchMessages({ status }).then(setItems);
  useEffect(() => { load(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = async (m, s) => { await adminApi.saveMessage(m._id, { status: s }); load(); };
  return (
    <>
      <PageHeader title="Messages" subtitle="From the contact form. Reply by email, then mark as answered." />
      <ul className="nav nav-tabs mb-3">{['new', 'read', 'answered', 'archived', ''].map((s) => <li key={s} className="nav-item"><button type="button" className={`nav-link ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>{s || 'All'}</button></li>)}</ul>
      <div className="d-grid gap-3">
        {items.length === 0 && <p className="text-muted-2">No messages</p>}
        {items.map((m) => (
          <div key={m._id} className="card"><div className="card-body">
            <div className="d-flex justify-content-between flex-wrap gap-2"><div><b>{m.name}</b> · <a href={`mailto:${m.email}`}>{m.email}</a>{m.orderNumber && <> · order <b>{m.orderNumber}</b></>}<div className="fs-8 text-muted-2">{fmtDateTime(m.createdAt)} · {m.language?.toUpperCase()}</div></div><Badge color={m.status === 'new' ? 'warning' : 'secondary'}>{m.status}</Badge></div>
            {m.subject && <div className="fw-bold mt-2">{m.subject}</div>}
            <p className="mt-1" style={{ whiteSpace: 'pre-wrap' }}>{m.message}</p>
            <div className="d-flex gap-2">
              <a className="btn btn-sm btn-dark" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Ihre Nachricht an DUFFTY'}`)}`} onClick={() => set(m, 'answered')}>✉ Reply</a>
              {m.status === 'new' && <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => set(m, 'read')}>Mark read</button>}
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => set(m, 'archived')}>Archive</button>
              <button type="button" className="btn btn-sm btn-link text-danger" onClick={async () => { if (window.confirm('Delete?')) { await adminApi.deleteMessage(m._id); load(); } }}>Delete</button>
            </div>
          </div></div>
        ))}
      </div>
    </>
  );
}
