import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useI18n } from '@i18n/index.jsx';
import { confirmNewsletter } from '@api/shop.js';
import Spinner from '@components/Spinner/Spinner.jsx';
import Seo from '@components/Seo/Seo.jsx';

export default function NewsletterConfirm() {
  const { t, link } = useI18n();
  const [params] = useSearchParams();
  const [state, setState] = useState(null);
  useEffect(() => { confirmNewsletter(params.get('token')).then((r) => setState(r)).catch(() => setState({ error: true })); }, [params]);
  if (!state) return <Spinner full />;
  return (
    <div className="container-xl py-5 text-center" style={{ maxWidth: 640 }}>
      <Seo title="Newsletter" noindex />
      <h1 style={{ fontSize: 44 }}>{state.error ? t('account.resetInvalid') : t('newsletter.confirmed')}</h1>
      {state.couponCode && <><p className="mt-4 eyebrow fs-8">{t('newsletter.yourCode')}</p><p className="fs-2 border border-dark d-inline-block px-4 py-2 ls-wide">{state.couponCode}</p></>}
      <div className="mt-4"><Link to={link('/shop')} className="btn btn-dark">{t('nav.allProducts')}</Link></div>
    </div>
  );
}
