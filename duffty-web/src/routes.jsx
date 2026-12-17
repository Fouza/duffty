// Every shop page lives under /:lang (de | en | fr) for SEO (hreflang)
import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import ShopLayout from '@layouts/ShopLayout.jsx';
import LanguageRedirect from '@pages/LanguageRedirect.jsx';
import Home from '@pages/Home.jsx';
import Spinner from '@components/Spinner/Spinner.jsx';

const Shop = lazy(() => import('@pages/Shop.jsx'));
const Product = lazy(() => import('@pages/Product.jsx'));
const Cart = lazy(() => import('@pages/Cart.jsx'));
const Checkout = lazy(() => import('@pages/Checkout.jsx'));
const OrderConfirmation = lazy(() => import('@pages/OrderConfirmation.jsx'));
const CmsPage = lazy(() => import('@pages/CmsPage.jsx'));
const Contact = lazy(() => import('@pages/Contact.jsx'));
const Wishlist = lazy(() => import('@pages/Wishlist.jsx'));
const NewsletterConfirm = lazy(() => import('@pages/NewsletterConfirm.jsx'));
const ReviewOrder = lazy(() => import('@pages/ReviewOrder.jsx'));
const Account = lazy(() => import('@pages/Account/Account.jsx'));
const AccountOrder = lazy(() => import('@pages/Account/AccountOrder.jsx'));
const ResetPassword = lazy(() => import('@pages/Account/ResetPassword.jsx'));
const NotFound = lazy(() => import('@pages/NotFound.jsx'));

const s = (el) => <Suspense fallback={<Spinner full />}>{el}</Suspense>;

export const routes = [
  { path: '/', element: <LanguageRedirect /> },
  {
    path: '/:lang',
    element: <ShopLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop', element: s(<Shop />) },
      { path: 'collections/:slug', element: s(<Shop />) },
      { path: 'p/:slug', element: s(<Product />) },
      { path: 'cart', element: s(<Cart />) },
      { path: 'checkout', element: s(<Checkout />) },
      { path: 'order/:id', element: s(<OrderConfirmation />) },
      { path: 'page/:slug', element: s(<CmsPage />) },
      { path: 'contact', element: s(<Contact />) },
      { path: 'wishlist', element: s(<Wishlist />) },
      { path: 'newsletter/confirm', element: s(<NewsletterConfirm />) },
      { path: 'review/:orderId', element: s(<ReviewOrder />) },
      { path: 'account', element: s(<Account />) },
      { path: 'account/orders/:id', element: s(<AccountOrder />), auth: true },
      { path: 'account/reset', element: s(<ResetPassword />) },
      { path: '*', element: s(<NotFound />) },
    ],
  },
];

export const router = createBrowserRouter(routes);
