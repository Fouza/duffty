import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useSelector } from 'react-redux';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import dayjs from 'dayjs';
import { fetchDashboard } from '@api/admin.js';
import { hasRole } from '@store/authSlice.js';
import { money, ago, fullName } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import { OrderStatusBadge } from '@components/StatusBadge/StatusBadge.jsx';

function Kpi({ label, value, change, hint }) {
  return (
    <div className="card h-100"><div className="card-body">
      <div className="fs-8 text-uppercase fw-bold text-muted-2" style={{ letterSpacing: '.08em' }}>{label}</div>
      <div className="fs-3 fw-bold mt-1">{value}</div>
      {change != null && <div className={`fs-8 fw-semibold ${change >= 0 ? 'text-success' : 'text-danger'}`}>{change >= 0 ? '▲' : '▼'} {Math.abs(change)} % vs previous period</div>}
      {hint && <div className="fs-8 text-muted-2">{hint}</div>}
    </div></div>
  );
}

export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);
  const refreshKey = useSelector((s) => s.notifications.refreshKey);
  const navigate = useNavigate();
  const [days, setDays] = useState(30);
  const [d, setD] = useState(null);
  const canShop = hasRole(user, 'admin', 'manager');
  useEffect(() => { if (canShop) fetchDashboard(days).then(setD); }, [days, refreshKey, canShop]);

  if (!canShop) return <><PageHeader title={`Hello ${user.firstName || ''}`} subtitle="Use the menu to edit products, the homepage and pages." /></>;
  if (!d) return <div className="spinner-border spinner-border-sm" />;
  const todo = [
    [d.todo.toShip, 'orders to prepare & ship', '/orders?status=paid,processing'],
    [d.todo.awaitingPayment, 'bank transfers to check', '/orders?status=awaiting_payment'],
    [d.todo.pendingReviews, 'reviews to approve', '/reviews'],
    [d.todo.newMessages, 'new messages', '/messages'],
  ];
  return (
    <>
      <PageHeader title={`Hello ${user.firstName || ''} 👋`} subtitle={`Today: ${money(d.today.revenue)} from ${d.today.orders} order(s)`}
        actions={<div className="btn-group">{[7, 30, 90].map((n) => <button key={n} type="button" className={`btn btn-sm ${days === n ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => setDays(n)}>{n} days</button>)}</div>} />
      <div className="row g-3 mb-3">
        <div className="col-6 col-xl-3"><Kpi label="Revenue" value={money(d.revenue)} change={d.revenueChange} /></div>
        <div className="col-6 col-xl-3"><Kpi label="Orders" value={d.orders} change={d.ordersChange} /></div>
        <div className="col-6 col-xl-3"><Kpi label="Average order" value={money(d.averageOrderValue)} /></div>
        <div className="col-6 col-xl-3"><Kpi label="New customers" value={d.newCustomers} hint={`${d.subscribers} newsletter subscribers`} /></div>
      </div>
      <div className="row g-3">
        <div className="col-xl-8">
          <div className="card mb-3"><div className="card-header">Revenue per day</div><div className="card-body" style={{ height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={d.series} margin={{ left: 0, right: 10, top: 10 }}>
                <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b8925a" stopOpacity={0.35} /><stop offset="100%" stopColor="#b8925a" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="date" tickFormatter={(v) => dayjs(v).format('D MMM')} fontSize={11} tickLine={false} axisLine={false} minTickGap={20} />
                <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v} €`} width={60} />
                <Tooltip formatter={(v, n) => (n === 'revenue' ? money(v) : v)} labelFormatter={(v) => dayjs(v).format('dddd D MMM')} />
                <Area type="monotone" dataKey="revenue" stroke="#0b0b0b" strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div></div>
          <div className="card"><div className="card-header d-flex justify-content-between">Latest orders <Link to="/orders" className="fs-7">See all</Link></div>
            <div className="table-responsive"><table className="table table-hover">
              <tbody>{d.latestOrders.map((o) => (
                <tr key={o._id} onClick={() => navigate(`/orders/${o._id}`)}>
                  <td className="fw-semibold">{o.number}</td><td>{fullName(o.shippingAddress) || o.email}</td><td><OrderStatusBadge status={o.status} /></td><td className="text-muted-2 fs-7">{ago(o.createdAt)}</td><td className="text-end fw-semibold">{money(o.total)}</td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card mb-3"><div className="card-header">To do</div><ul className="list-group list-group-flush">
            {todo.map(([n, label, to]) => <Link key={label} to={to} className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"><span>{label}</span><span className={`badge ${n ? 'text-bg-dark' : 'text-bg-light'}`}>{n}</span></Link>)}
          </ul></div>
          <div className="card mb-3"><div className="card-header">Top products ({days} days)</div><ul className="list-group list-group-flush">
            {d.topProducts.length === 0 && <li className="list-group-item text-muted-2 fs-7">No sales yet</li>}
            {d.topProducts.map((p) => <li key={p._id} className="list-group-item d-flex gap-2 align-items-center">{p.image && <img src={p.image} alt="" className="thumb" />}<span className="flex-grow-1">{p.name}</span><span className="fs-7 text-muted-2">{p.quantity} sold</span><b className="fs-7">{money(p.revenue)}</b></li>)}
          </ul></div>
          <div className="card"><div className="card-header">⚠ Low stock</div><ul className="list-group list-group-flush">
            {d.lowStock.length === 0 && <li className="list-group-item text-muted-2 fs-7">All good</li>}
            {d.lowStock.map((p) => <Link key={p.sku} to={`/products/${p._id}`} className="list-group-item list-group-item-action d-flex justify-content-between"><span>{p.name} · {p.sizeMl} ml</span><span className={`badge ${p.stock <= 0 ? 'text-bg-danger' : 'text-bg-warning'}`}>{p.stock}</span></Link>)}
          </ul></div>
        </div>
      </div>
    </>
  );
}
