import ProductCard from '@components/ProductCard/ProductCard.jsx';
import styles from './ProductGrid.module.scss';
export default function ProductGrid({ products = [], loading, columns = 4 }) {
  if (loading) return <div className={styles.grid} style={{ '--cols': columns }}>{Array.from({ length: columns }, (_, i) => <div key={i} className={`skeleton ${styles.skel}`} />)}</div>;
  return <div className={styles.grid} style={{ '--cols': columns }}>{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>;
}
