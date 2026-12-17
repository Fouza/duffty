import { useI18n } from '@i18n/index.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './FeatureStrip.module.scss';
// 4 icons with title + text (benefits under the hero, values under "Universe")
export default function FeatureStrip({ items = [], compact }) {
  const { tr } = useI18n();
  if (!items.length) return null;
  return (
    <section className={`${styles.strip} ${compact ? styles.compact : ''}`}>
      <div className="container-xl">
        <ul className={styles.list}>
          {items.map((b, k) => (
            <li key={k}>
              <Icon name={b.icon || 'sparkle'} size={compact ? 38 : 40} stroke={1.1} />
              <h3>{tr(b.title)}</h3>
              <p>{tr(b.text)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
