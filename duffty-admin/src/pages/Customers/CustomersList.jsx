import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { fetchCustomers, exportCustomers } from '@api/admin.js';
import { money, fmtDate, fullName } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import Pagination from '@components/Pagination/Pagination.jsx';

export default function CustomersList() {
  const navigate = useNavigate();
  const [q, setQ] = useState({ search: '', type: '', page: 1 });
  const [data, setData] = useState(null);
  useEffect(() => { fetchCustomers(q).then(setData); }, [q]);
  return (
    <>
      <PageHeader title="Customers" subtitle={data ? `${data.total} customer(s)` : ''} actions={<button type="button" className="btn btn-outline-dark btn-sm" onClick={exportCustomers}>⇩ Export CSV</button>} />
      <div className="card">
        <div className="card-body d-flex gap-2 border-bottom">
          <input className="form-control form-control-sm" style={{ maxWidth: 300 }} placeholder="Search email or name…" onKeyDown={(e) => e.key === 'Enter' && setQ({ ...q, search: e.target.value, page: 1 })} onBlur={(e) => setQ({ ...q, search: e.target.value, page: 1 })} />
          <select className="form-select form-select-sm" style={{ maxWidth: 180 }} value={q.type} onChange={(e) => setQ({ ...q, type: e.target.value, page: 1 })}><option value="">All</option><option value="registered">With account</option><option value="guest">Guests</option></select>
        </div>
        <div className="table-responsive"><table className="table table-hover">
          <thead><tr><th>Customer</th><th>Country</th><th>Account</th><th>Orders</th><th>Spent</th><th>Last order</th><th>Since</th></tr></thead>
          <tbody>{data?.items.map((c) => (
            <tr key={c._id} onClick={() => navigate(`/customers/${c._id}`)}>
              <td><div className="fw-semibold">{fullName(c) || '–'}</div><div className="fs-8 text-muted-2">{c.email}</div></td><td>{c.address?.country}</td><td className="fs-7">{c.isGuest ? 'Guest' : '✓ Account'}</td><td>{c.ordersCount}</td><td className="fw-semibold">{money(c.totalSpent)}</td><td className="fs-7">{fmtDate(c.lastOrderAt)}</td><td className="fs-7">{fmtDate(c.createdAt)}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <Pagination page={data?.page} pages={data?.pages} onChange={(page) => setQ({ ...q, page })} />
      </div>
    </>
  );
}
