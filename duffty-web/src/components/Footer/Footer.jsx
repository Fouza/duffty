import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { uiActions } from '@store/uiSlice.js';
import Logo from '@components/Logo/Logo.jsx';
import Icon from '@components/Icon/Icon.jsx';
import PaymentIcons from '@components/PaymentIcons/PaymentIcons.jsx';
import LanguageSwitcher from '@components/LanguageSwitcher/LanguageSwitcher.jsx';
import styles from './Footer.module.scss';

const SOCIAL = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['pinterest', 'Pinterest'], ['x', 'X']];

export default function Footer() {
  const { t, tr, link } = useI18n();
  const dispatch = useDispatch();
  const { data: settings, pages, collections } = useSelector((s) => s.settings);
  const byGroup = (g) => pages.filter((p) => p.showInFooter === g);
  const social = settings?.social || {};
  return (
    <footer className={styles.footer}>
      <div className="container-xl">
        <div className="row g-5">
          <div className="col-lg-4">
            <Logo />
            <p className={styles.about}>{t('footer.about')}</p>
            <div className={styles.social}>
              {SOCIAL.filter(([k]) => social[k]).map(([k, label]) => (
                <a key={k} href={social[k]} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon name={k === 'x' ? 'x_social' : k} size={20} /></a>
              ))}
            </div>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <h3 className={styles.h}>{t('footer.shop')}</h3>
            <ul>
              <li><Link to={link('/shop')}>{t('nav.allProducts')}</Link></li>
              {collections.map((c) => <li key={c._id}><Link to={link(`/collections/${c.slug}`)}>{tr(c.name)}</Link></li>)}
              <li><Link to={link('/wishlist')}>{t('nav.wishlist')}</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <h3 className={styles.h}>{t('footer.help')}</h3>
            <ul>
              {byGroup('help').map((p) => <li key={p._id}><Link to={link(`/page/${p.slug}`)}>{tr(p.title)}</Link></li>)}
              <li><Link to={link('/contact')}>{t('nav.contact')}</Link></li>
              <li><Link to={link('/account')}>{t('nav.account')}</Link></li>
              {byGroup('brand').map((p) => <li key={p._id}><Link to={link(`/page/${p.slug}`)}>{tr(p.title)}</Link></li>)}
            </ul>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <h3 className={styles.h}>{t('footer.legal')}</h3>
            <ul>
              {byGroup('legal').map((p) => <li key={p._id}><Link to={link(`/page/${p.slug}`)}>{tr(p.title)}</Link></li>)}
              <li><button type="button" className="btn-link-plain" onClick={() => dispatch(uiActions.setCookieSettings(true))}>{t('footer.cookies')}</button></li>
            </ul>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <h3 className={styles.h}>{t('footer.payment')}</h3>
            <PaymentIcons light />
            <div className="mt-4"><LanguageSwitcher variant="select" /></div>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} {settings?.store?.name || 'Duffty Parfums'}. {t('footer.rights')}</span>
          <span>{t('product.inclVat')} · {t('product.plusShipping')}</span>
        </div>
      </div>
    </footer>
  );
}
