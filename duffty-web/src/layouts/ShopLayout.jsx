import { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router';
import { useSelector } from 'react-redux';
import { I18nProvider, LANGUAGES } from '@i18n/index.jsx';
import { track } from '@helpers/tracking.js';
import AnnouncementBar from '@components/AnnouncementBar/AnnouncementBar.jsx';
import Header from '@components/Header/Header.jsx';
import Footer from '@components/Footer/Footer.jsx';
import CartDrawer from '@components/CartDrawer/CartDrawer.jsx';
import SearchOverlay from '@components/SearchOverlay/SearchOverlay.jsx';
import CookieBanner from '@components/CookieBanner/CookieBanner.jsx';
import NewsletterPopup from '@components/NewsletterPopup/NewsletterPopup.jsx';
import WhatsAppButton from '@components/WhatsAppButton/WhatsAppButton.jsx';
import Seo from '@components/Seo/Seo.jsx';

export default function ShopLayout() {
  const { lang } = useParams();
  const { pathname, search } = useLocation();
  const ready = useSelector((s) => !s.settings.loading);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { window.scrollTo(0, 0); if (ready) track('PageView'); }, [pathname, ready]);

  if (!LANGUAGES.includes(lang)) return <Navigate to={`/de${pathname}${search}`} replace />;
  return (
    <I18nProvider lang={lang}>
      <Seo />
      <a href="#main" className="visually-hidden-focusable">Skip to content</a>
      <AnnouncementBar />
      <Header />
      <main id="main" style={{ minHeight: '60vh' }}><Outlet /></main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <CookieBanner />
      <NewsletterPopup />
      <WhatsAppButton />
    </I18nProvider>
  );
}
