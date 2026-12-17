import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { fetchPage } from '@api/shop.js';
import Seo from '@components/Seo/Seo.jsx';
import Spinner from '@components/Spinner/Spinner.jsx';
import Accordion from '@components/Accordion/Accordion.jsx';
import NotFound from './NotFound.jsx';

export default function CmsPage() {
  const { slug } = useParams();
  const { tr } = useI18n();
  const faq = useSelector((s) => s.settings.data?.faq) || [];
  const [page, setPage] = useState(undefined);
  useEffect(() => { setPage(undefined); fetchPage(slug).then(setPage).catch(() => setPage(null)); }, [slug]);
  if (page === undefined) return <Spinner full />;
  if (page === null) return <NotFound />;
  const jsonLd = slug === 'faq' && faq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: tr(f.question), acceptedAnswer: { '@type': 'Answer', text: tr(f.answer) } })) } : undefined;
  return (
    <>
      <Seo title={tr(page.seo?.title) || tr(page.title)} description={tr(page.seo?.description)} jsonLd={jsonLd} />
      <div className="page-head bg-paper"><span className="eyebrow">DUFFTY PARFUMS</span><h1>{tr(page.title)}</h1></div>
      <div className="container-xl py-5" style={{ maxWidth: 820 }}>
        <div className="rich-text" dangerouslySetInnerHTML={{ __html: tr(page.content) }} />
        {slug === 'faq' && <Accordion items={faq.map((f, k) => ({ id: `q${k}`, title: tr(f.question), content: <p className="m-0">{tr(f.answer)}</p> }))} />}
      </div>
    </>
  );
}
