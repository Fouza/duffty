import styles from './PaymentIcons.module.scss';
// Simple text badges (no third-party logos to download)
const METHODS = [['VISA', '#1a1f71'], ['Mastercard', '#eb001b'], ['PayPal', '#003087'], ['Klarna', '#ffb3c7', '#111'], ['Apple Pay', '#000'], ['Google Pay', '#3c4043'], ['SEPA', '#10298e']];
export default function PaymentIcons({ light }) {
  return (
    <ul className={`${styles.list} ${light ? styles.light : ''}`}>
      {METHODS.map(([name, bg, fg]) => <li key={name} style={{ '--bg': bg, '--fg': fg || '#fff' }}>{name}</li>)}
    </ul>
  );
}
