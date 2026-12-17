import { Link } from 'react-router';
export default function PageHeader({ title, subtitle, back, actions }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div className="min-w-0">
        {back && <Link to={back} className="fs-7 text-muted-2 text-decoration-none">← Back</Link>}
        <h1 className="h3 m-0">{title}</h1>
        {subtitle && <div className="text-muted-2 fs-7 mt-1">{subtitle}</div>}
      </div>
      {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
