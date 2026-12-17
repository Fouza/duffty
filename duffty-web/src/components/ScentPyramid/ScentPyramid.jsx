import { useI18n } from '@i18n/index.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './ScentPyramid.module.scss';
// Top / heart / base notes with when you smell them (like Kazaar)
export default function ScentPyramid({ notes = {} }) {
  const { t, tr } = useI18n();
  const levels = [['top', 'topWhen', '62%'], ['heart', 'heartWhen', '80%'], ['base', 'baseWhen', '100%']];
  return (
    <div className={styles.pyramid}>
      {levels.map(([k, when, width]) => notes[k]?.length > 0 && (
        <div key={k} className={styles.level}>
          <div className={styles.bar} style={{ width }}>
            <div className={styles.head}><b>{t(`product.${k}`)}</b><span><Icon name="clock" size={14} /> {t(`product.${when}`)}</span></div>
            <div className={styles.notes}>{notes[k].map((n, i) => <span key={i}>{tr(n)}</span>)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
