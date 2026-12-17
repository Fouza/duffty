import { useSelector } from 'react-redux';
import Icon from '@components/Icon/Icon.jsx';
import styles from './WhatsAppButton.module.scss';
export default function WhatsAppButton() {
  const number = useSelector((s) => s.settings.data?.store?.whatsapp);
  if (!number) return null;
  return <a className={styles.btn} href={`https://wa.me/${number.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><Icon name="whatsapp" size={28} stroke={1.6} /></a>;
}
