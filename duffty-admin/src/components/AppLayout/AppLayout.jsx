import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { authActions, hasRole } from '@store/authSlice.js';
import { notify } from '@store/notificationsSlice.js';
import { fetchDashboard } from '@api/admin.js';
import { SHOP_URL } from '@api/client.js';
import Toasts from '@components/Toasts/Toasts.jsx';
import styles from './AppLayout.module.scss';

const NAV = [
  { group: 'Sell', items: [
    { to: '/', label: 'Dashboard', icon: '◧', end: true },
    { to: '/orders', label: 'Orders', icon: '🛍', roles: ['admin', 'manager'], badge: 'orders' },
    { to: '/customers', label: 'Customers', icon: '👤', roles: ['admin', 'manager'] },
    { to: '/reviews', label: 'Reviews', icon: '★', roles: ['admin', 'manager'], badge: 'reviews' },
    { to: '/messages', label: 'Messages', icon: '✉', roles: ['admin', 'manager'], badge: 'messages' },
  ] },
  { group: 'Catalogue', items: [
    { to: '/products', label: 'Products', icon: '◆' },
    { to: '/collections', label: 'Collections', icon: '▦' },
    { to: '/coupons', label: 'Discount codes', icon: '%', roles: ['admin', 'manager'] },
  ] },
  { group: 'Marketing & content', items: [
    { to: '/content/home', label: 'Homepage', icon: '⌂' },
    { to: '/content/pages', label: 'Pages & legal', icon: '¶' },
    { to: '/newsletter', label: 'Newsletter', icon: '✦', roles: ['admin', 'manager'] },
    { to: '/media', label: 'Media library', icon: '▣' },
  ] },
  { group: 'Settings', items: [
    { to: '/settings/marketing', label: 'Marketing & tracking', icon: '◎', roles: ['admin'] },
    { to: '/settings/store', label: 'Store settings', icon: '⚙', roles: ['admin'] },
    { to: '/settings/staff', label: 'Staff accounts', icon: '👥', roles: ['admin'] },
  ] },
];

export default function AppLayout() {
  const { user, ready } = useSelector((s) => s.auth);
  const { newOrders, refreshKey } = useSelector((s) => s.notifications);
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [todo, setTodo] = useState({});
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { if (user && hasRole(user, 'admin', 'manager')) fetchDashboard(7).then((d) => setTodo(d.todo)).catch(() => {}); }, [user, refreshKey, pathname]);
  useEffect(() => { if (pathname.startsWith('/orders')) dispatch(notify.clearNewOrders()); }, [pathname, dispatch]);

  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;
  const badges = { orders: (todo.toShip || 0) + newOrders, reviews: todo.pendingReviews, messages: todo.newMessages };

  return (
    <div className={styles.app}>
      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.brand}><span className="font-display">DUFFTY</span><small>BACK OFFICE</small></div>
        <nav>
          {NAV.map((g) => {
            const items = g.items.filter((i) => !i.roles || hasRole(user, ...i.roles));
            if (!items.length) return null;
            return (
              <div key={g.group} className={styles.group}>
                <div className={styles.groupLabel}>{g.group}</div>
                {items.map((i) => (
                  <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
                    <span className={styles.icon}>{i.icon}</span><span className="flex-grow-1">{i.label}</span>
                    {i.badge && badges[i.badge] > 0 && <span className={styles.badge}>{badges[i.badge]}</span>}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
        <div className={styles.foot}>
          <a href={SHOP_URL} target="_blank" rel="noreferrer" className={styles.link}><span className={styles.icon}>↗</span>Open the shop</a>
          <NavLink to="/profile" className={styles.link}><span className={styles.icon}>☺</span><span className="text-truncate">{user.firstName || user.email}</span></NavLink>
          <button type="button" className={styles.link} onClick={() => dispatch(authActions.logout())}><span className={styles.icon}>⎋</span>Log out</button>
        </div>
      </aside>
      {open && <div className={styles.backdrop} onClick={() => setOpen(false)} />}
      <div className={styles.main}>
        <div className={styles.mobileBar}><button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setOpen(true)}>☰ Menu</button><b className="font-display fs-4">DUFFTY</b><span /></div>
        <div className={styles.content}><Outlet /></div>
      </div>
      <Toasts />
    </div>
  );
}
