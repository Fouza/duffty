import { useI18n } from '@i18n/index.jsx';
import styles from './ScentProfile.module.scss';
// 1..5 sliders: intensity, sillage, longevity, fresh↔warm, everyday↔statement
export default function ScentProfile({ profile = {} }) {
  const { t } = useI18n();
  const rows = [
    ['intensity', t('product.soft'), t('product.strong')],
    ['sillage', t('product.close'), t('product.far')],
    ['longevity', t('product.short'), t('product.long')],
    ['freshWarm', ...t('product.freshWarm')],
    ['everydayStatement', ...t('product.everydayStatement')],
  ];
  return (
    <div className={styles.profile}>
      {rows.map(([k, left, right]) => (
        <div key={k} className={styles.row}>
          {['intensity', 'sillage', 'longevity'].includes(k) && <div className={styles.label}>{t(`product.${k}`)}</div>}
          <div className={styles.scale}>
            <span>{left}</span>
            <div className={styles.track}><div className={styles.dot} style={{ left: `${((Number(profile[k]) || 3) - 1) * 25}%` }} /></div>
            <span>{right}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
