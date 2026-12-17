import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { selectCartCount, cartActions } from '@store/cartSlice.js';
import { uiActions } from '@store/uiSlice.js';
import Logo from '@components/Logo/Logo.jsx';
import Icon from '@components/Icon/Icon.jsx';
import LanguageSwitcher from '@components/LanguageSwitcher/LanguageSwitcher.jsx';
import styles from './Header.module.scss';

export default function Header() {
  const { t, tr, link } = useI18n();
  const dispatch = useDispatch();
  const count = useSelector(selectCartCount);
  const collections = useSelector((s) => s.settings.collections);
  const menuOpen = useSelector((s) => s.ui.menuOpen);
  const wishCount = useSelector((s) => s.wishlist.slugs.length);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { const f = () => setScrolled(window.scrollY > 40); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  useEffect(() => { dispatch(uiActions.setMenu(false)); }, [pathname, dispatch]);
  useEffect(() => { document.body.style.overflow = menuOpen ? 'hidden' : ''; }, [menuOpen]);

  const nav = [
    { to: link(''), label: t('nav.home'), end: true },
    { to: link('/shop'), label: t('nav.shop') },
    { label: t('nav.collections'), children: collections.map((c) => ({ to: link(`/collections/${c.slug}`), label: tr(c.name) })) },
    { to: link('/page/ueber-uns'), label: t('nav.about') },
    { to: link('/contact'), label: t('nav.contact') },
  ];

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container-xl ${styles.inner}`}>
        <button type="button" className={`${styles.icon} ${styles.burger}`} onClick={() => dispatch(uiActions.setMenu(true))} aria-label={t('nav.menu')}><Icon name="menu" size={26} /></button>
        <Link to={link('')} className={styles.logo} aria-label="DUFFTY Parfums"><Logo /></Link>
        <nav className={styles.nav} aria-label="Main">
          {nav.map((n) => (n.children ? (
            <div key={n.label} className={styles.dropdown}>
              <button type="button" className={`${styles.link} ${pathname.includes('/collections/') ? styles.activeLink : ''}`}>{n.label}</button>
              <div className={styles.menu}>
                {n.children.map((c) => <NavLink key={c.to} to={c.to}>{c.label}</NavLink>)}
                <NavLink to={link('/shop')}>{t('nav.allProducts')}</NavLink>
              </div>
            </div>
          ) : (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `${styles.link} ${isActive ? styles.activeLink : ''}`}>{n.label}</NavLink>
          )))}
        </nav>
        <div className={styles.actions}>
          <div className={styles.lang}><LanguageSwitcher /></div>
          <button type="button" className={styles.icon} onClick={() => dispatch(uiActions.setSearch(true))} aria-label={t('nav.search')}><Icon name="search" size={26} /></button>
          <Link to={link('/account')} className={`${styles.icon} ${styles.hideSm}`} aria-label={t('nav.account')}><Icon name="user" size={26} /></Link>
          <Link to={link('/wishlist')} className={`${styles.icon} ${styles.hideSm}`} aria-label={t('nav.wishlist')}><Icon name="heart" size={24} />{wishCount > 0 && <span className={styles.badge}>{wishCount}</span>}</Link>
          <button type="button" className={styles.icon} onClick={() => dispatch(cartActions.openDrawer())} aria-label={t('nav.cart')}>
            <Icon name="bag" size={26} /><span className={styles.badge}>{count}</span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`${styles.mobile} ${menuOpen ? styles.mobileOpen : ''}`} aria-hidden={!menuOpen}>
        <div className={styles.mobileHead}>
          <Logo size="sm" />
          <button type="button" className={styles.icon} onClick={() => dispatch(uiActions.setMenu(false))} aria-label={t('common.close')}><Icon name="x" size={26} /></button>
        </div>
        <nav className={styles.mobileNav}>
          {nav.flatMap((n) => (n.children ? n.children.map((c) => <NavLink key={c.to} to={c.to} className={styles.sub}>{c.label}</NavLink>) : [<NavLink key={n.to} to={n.to} end={n.end}>{n.label}</NavLink>]))}
          <NavLink to={link('/account')}>{t('nav.account')}</NavLink>
          <NavLink to={link('/wishlist')}>{t('nav.wishlist')}</NavLink>
        </nav>
        <div className="px-4 pb-4"><LanguageSwitcher variant="select" /></div>
      </div>
      {menuOpen && <div className={styles.backdrop} onClick={() => dispatch(uiActions.setMenu(false))} />}
    </header>
  );
}
