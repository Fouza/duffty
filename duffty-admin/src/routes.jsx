// Route objects with roles (blueprint: auth + roles on each route)
import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { useSelector } from 'react-redux';
import AppLayout from '@components/AppLayout/AppLayout.jsx';
import Login, { ResetPassword } from '@pages/Login.jsx';
import Dashboard from '@pages/Dashboard.jsx';
import { hasRole } from '@store/authSlice.js';

const OrdersList = lazy(() => import('@pages/Orders/OrdersList.jsx'));
const OrderDetail = lazy(() => import('@pages/Orders/OrderDetail.jsx'));
const ProductsList = lazy(() => import('@pages/Products/ProductsList.jsx'));
const ProductEdit = lazy(() => import('@pages/Products/ProductEdit.jsx'));
const Collections = lazy(() => import('@pages/Collections.jsx'));
const Reviews = lazy(() => import('@pages/Reviews.jsx'));
const CustomersList = lazy(() => import('@pages/Customers/CustomersList.jsx'));
const CustomerDetail = lazy(() => import('@pages/Customers/CustomerDetail.jsx'));
const Coupons = lazy(() => import('@pages/Coupons.jsx'));
const Newsletter = lazy(() => import('@pages/Newsletter.jsx'));
const Messages = lazy(() => import('@pages/Messages.jsx'));
const HomeContent = lazy(() => import('@pages/Content/HomeContent.jsx'));
const PagesList = lazy(() => import('@pages/Content/PagesList.jsx'));
const PageEdit = lazy(() => import('@pages/Content/PageEdit.jsx'));
const Media = lazy(() => import('@pages/Media.jsx'));
const StoreSettings = lazy(() => import('@pages/Settings/StoreSettings.jsx'));
const MarketingSettings = lazy(() => import('@pages/Settings/MarketingSettings.jsx'));
const Staff = lazy(() => import('@pages/Settings/Staff.jsx'));
const Profile = lazy(() => import('@pages/Profile.jsx'));

function Guard({ roles, children }) {
  const user = useSelector((s) => s.auth.user);
  if (roles && !hasRole(user, ...roles)) return <Navigate to="/" replace />;
  return <Suspense fallback={<div className="spinner-border spinner-border-sm" />}>{children}</Suspense>;
}
const SHOP = ['admin', 'manager'];
const ADMIN = ['admin'];
const r = (path, el, roles) => ({ path, element: <Guard roles={roles}>{el}</Guard> });

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/reset-password', element: <ResetPassword /> },
  {
    path: '/', element: <AppLayout />, children: [
      { index: true, element: <Dashboard /> },
      r('orders', <OrdersList />, SHOP), r('orders/:id', <OrderDetail />, SHOP),
      r('products', <ProductsList />), r('products/:id', <ProductEdit />),
      r('collections', <Collections />),
      r('reviews', <Reviews />, SHOP),
      r('customers', <CustomersList />, SHOP), r('customers/:id', <CustomerDetail />, SHOP),
      r('coupons', <Coupons />, SHOP),
      r('newsletter', <Newsletter />, SHOP),
      r('messages', <Messages />, SHOP),
      r('content/home', <HomeContent />), r('content/pages', <PagesList />), r('content/pages/:id', <PageEdit />),
      r('media', <Media />),
      r('settings/store', <StoreSettings />, ADMIN), r('settings/marketing', <MarketingSettings />, ADMIN), r('settings/staff', <Staff />, ADMIN),
      r('profile', <Profile />),
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
