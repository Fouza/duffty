import styles from './Logo.module.scss';
// Text logo, like the bottle label: DUFFTY / P A R F U M S
export default function Logo({ size = 'md', light = true }) {
  return (
    <span className={`${styles.logo} ${styles[size]} ${light ? styles.light : styles.dark}`}>
      <span className={styles.name}>DUFFTY</span>
      <span className={styles.sub}>PARFUMS</span>
    </span>
  );
}
