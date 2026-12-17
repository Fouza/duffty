import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useI18n } from '@i18n/index.jsx';
import Icon from '@components/Icon/Icon.jsx';
import styles from './AnnouncementBar.module.scss';

const ICONS = ['truck', 'box', 'shield', 'sparkle'];
// Desktop: all messages side by side. Mobile: one at a time.
export default function AnnouncementBar() {
  const { tr } = useI18n();
  const items = useSelector((s) => s.settings.data?.announcements) || [];
  const [i, setI] = useState(0);
  useEffect(() => { if (items.length < 2) return undefined; const id = setInterval(() => setI((x) => (x + 1) % items.length), 4000); return () => clearInterval(id); }, [items.length]);
  if (!items.length) return null;
  return (
    <div className={styles.bar}>
      <div className={`container-xl ${styles.row}`}>
        {items.map((a, k) => (
          <div key={k} className={`${styles.item} ${k === i ? styles.active : ''}`}>
            <Icon name={ICONS[k % ICONS.length]} size={20} /> <span>{tr(a)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
