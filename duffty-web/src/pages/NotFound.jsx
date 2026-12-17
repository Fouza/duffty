import { Link } from 'react-router';
import { useI18n } from '@i18n/index.jsx';
import Seo from '@components/Seo/Seo.jsx';
export default function NotFound() {
  const { t, link } = useI18n();
  return (
    <div className="container-xl text-center" style={{ padding: '120px 0' }}>
      <Seo title={t('notFound.title')} noindex />
      <span className="eyebrow">404</span>
      <h1 style={{ fontSize: 56 }} className="mt-3">{t('notFound.title')}</h1>
      <p className="text-muted-2">{t('notFound.text')}</p>
      <Link to={link('')} className="btn btn-dark mt-3">{t('notFound.back')}</Link>
    </div>
  );
}
