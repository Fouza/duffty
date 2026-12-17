import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@i18n/index.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './HeroSlider.module.scss';

// Slides are edited in the back office (Content → Homepage). Titles accept <br> for line breaks.
export default function HeroSlider({ slides = [] }) {
  const { tr, link } = useI18n();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => { if (slides.length < 2 || paused) return undefined; const id = setInterval(() => setI((x) => (x + 1) % slides.length), 6500); return () => clearInterval(id); }, [slides.length, paused]);
  if (!slides.length) return null;
  const href = (l) => (l?.startsWith('http') ? l : link(l || '/shop'));
  return (
    <section className={styles.hero} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      {slides.map((s, k) => (
        <div key={k} className={`${styles.slide} ${k === i ? styles.active : ''}`} aria-hidden={k !== i}>
          <div className={styles.image} style={{ backgroundImage: `url(${s.image})` }} />
          <div className={styles.shade} />
          <div className={`container-xl ${styles.content}`}>
            <div className={styles.text}>
              {tr(s.eyebrow) && <div className={styles.eyebrow}><span>{tr(s.eyebrow)}</span></div>}
              {k === 0 ? <h1 className={styles.title} dangerouslySetInnerHTML={{ __html: tr(s.title) }} /> : <h2 className={styles.title} dangerouslySetInnerHTML={{ __html: tr(s.title) }} />}
              {tr(s.subtitle) && <p className={styles.subtitle}>{tr(s.subtitle)}</p>}
              {tr(s.ctaLabel) && <Link to={href(s.ctaLink)} className={`btn btn-light ${styles.cta}`} tabIndex={k === i ? 0 : -1}>{tr(s.ctaLabel)} <Icon name="arrowRight" size={18} /></Link>}
            </div>
          </div>
        </div>
      ))}
      {slides.length > 1 && (
        <div className={styles.dots}>
          {slides.map((_, k) => <button key={k} type="button" className={k === i ? styles.dotOn : ''} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} />)}
        </div>
      )}
    </section>
  );
}
