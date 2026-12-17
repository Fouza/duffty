import styles from './Stars.module.scss';
export default function Stars({ value = 0, count, size = 14, onChange }) {
  return (
    <span className={styles.wrap} aria-label={`${value} / 5`}>
      <span className={styles.stars} style={{ fontSize: size }}>
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = Math.max(0, Math.min(1, value - i + 1));
          return onChange ? (
            <button type="button" key={i} className={styles.btn} onClick={() => onChange(i)} aria-label={`${i}`}>
              <span className={styles.star} style={{ '--fill': `${(i <= value ? 1 : 0) * 100}%` }}>★</span>
            </button>
          ) : <span key={i} className={styles.star} style={{ '--fill': `${fill * 100}%` }}>★</span>;
        })}
      </span>
      {count != null && <span className={styles.count}>({count})</span>}
    </span>
  );
}
