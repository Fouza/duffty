import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import { fetchHome } from '@api/shop.js';
import HeroSlider from '@components/HeroSlider/HeroSlider.jsx';
import FeatureStrip from '@components/FeatureStrip/FeatureStrip.jsx';
import SectionTitle from '@components/SectionTitle/SectionTitle.jsx';
import CollectionCards from '@components/CollectionCards/CollectionCards.jsx';
import ProductGrid from '@components/ProductGrid/ProductGrid.jsx';
import UniverseSection from '@components/UniverseSection/UniverseSection.jsx';
import ReviewsStrip from '@components/ReviewsStrip/ReviewsStrip.jsx';
import NewsletterSection from '@components/NewsletterSection/NewsletterSection.jsx';
import Seo from '@components/Seo/Seo.jsx';
import Icon from '@components/Icon/Icon.jsx';

export default function Home() {
  const { t, link } = useI18n();
  const settings = useSelector((s) => s.settings.data);
  const [home, setHome] = useState(null);
  useEffect(() => { fetchHome().then(setHome).catch(() => setHome({ collections: [], bestsellers: [], reviews: [] })); }, []);
  const origin = window.location.origin;
  const jsonLd = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', name: 'DUFFTY Parfums', url: origin, logo: `${origin}/favicon.svg`, sameAs: Object.values(settings?.social || {}).filter(Boolean) },
      { '@type': 'WebSite', name: 'DUFFTY Parfums', url: origin, potentialAction: { '@type': 'SearchAction', target: `${origin}/de/shop?search={q}`, 'query-input': 'required name=q' } },
    ],
  };
  return (
    <>
      <Seo jsonLd={jsonLd} />
      <HeroSlider slides={settings?.hero || []} />
      <FeatureStrip items={settings?.benefits} />
      {home?.collections?.length > 0 && (
        <section className="section">
          <div className="container-xl">
            <SectionTitle title={t('home.collectionsTitle')} text={t('home.collectionsText')} />
            <CollectionCards collections={home.collections} />
          </div>
        </section>
      )}
      <section className="section pt-0">
        <div className="container-xl">
          <SectionTitle title={t('home.bestTitle')} text={t('home.bestText')} />
          <ProductGrid products={home?.bestsellers?.slice(0, 4)} loading={!home} />
          <div className="text-center mt-5"><Link to={link('/shop')} className="btn btn-outline-dark">{t('nav.allProducts')} <Icon name="arrowRight" size={16} /></Link></div>
        </div>
      </section>
      <UniverseSection data={settings?.universe} />
      <FeatureStrip items={settings?.values} compact />
      <ReviewsStrip reviews={home?.reviews} />
      <NewsletterSection />
    </>
  );
}
