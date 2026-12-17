import { useEffect, useState } from 'react';
import * as adminApi from '@api/admin.js';
import { fmtDate } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import { Badge } from '@components/StatusBadge/StatusBadge.jsx';

export default function Newsletter() {
  const [status, setStatus] = useState('confirmed');
  const [items, setItems] = useState([]);
  const load = () => adminApi.fetchSubscribers({ status }).then(setItems);
  useEffect(() => { load(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <PageHeader title="Newsletter subscribers" subtitle="Double opt-in (required in Germany): only “confirmed” addresses may receive marketing emails. Export them to Brevo, Mailchimp or Klaviyo." actions={<button type="button" className="btn btn-outline-dark btn-sm" onClick={adminApi.exportSubscribers}>⇩ Export confirmed (CSV)</button>} />
      <ul className="nav nav-tabs mb-3">{['confirmed', 'pending', 'unsubscribed'].map((s) => <li key={s} className="nav-item"><button type="button" className={`nav-link ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>{s}</button></li>)}</ul>
      <div className="card"><div className="table-responsive"><table className="table">
        <thead><tr><th>Email</th><th>Language</th><th>Source</th><th>Status</th><th>Date</th><th /></tr></thead>
        <tbody>{items.map((s) => <tr key={s._id}><td>{s.email}</td><td>{s.language?.toUpperCase()}</td><td className="fs-7">{s.source}</td><td><Badge color={s.status === 'confirmed' ? 'success' : 'secondary'}>{s.status}</Badge></td><td className="fs-7">{fmtDate(s.confirmedAt || s.createdAt)}</td><td className="text-end"><button type="button" className="btn btn-sm btn-link text-danger" onClick={async () => { if (window.confirm(`Delete ${s.email}? (GDPR erasure request)`)) { await adminApi.deleteSubscriber(s._id); load(); } }}>Delete</button></td></tr>)}</tbody>
      </table>{items.length === 0 && <p className="text-muted-2 p-3 m-0">No subscribers</p>}</div></div>
    </>
  );
}
