import { useState } from 'react';
import Icon from '@components/Icon/Icon.jsx';
import styles from './Accordion.module.scss';
// items: [{ id, title, content }]
export default function Accordion({ items, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen ?? items[0]?.id);
  return (
    <div className={styles.acc}>
      {items.filter(Boolean).map((it) => (
        <div key={it.id} className={styles.item} id={it.id}>
          <button type="button" className={styles.head} aria-expanded={open === it.id} onClick={() => setOpen(open === it.id ? null : it.id)}>
            <span>{it.title}</span><Icon name={open === it.id ? 'minus' : 'plus'} size={18} />
          </button>
          {open === it.id && <div className={styles.body}>{it.content}</div>}
        </div>
      ))}
    </div>
  );
}
