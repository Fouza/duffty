import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { fetchPages } from '@api/admin.js';
import { SHOP_URL } from '@api/client.js';
import { fmtDate } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';

const GROUP = { legal: 'Footer › Legal', help: 'Footer › Help', brand: 'Footer › Help (brand)', none: 'Not in footer' };
export default function PagesList() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  useEffect(() => { fetchPages().then(setItems); }, []);
  const todo = items.filter((p) => ['impressum', 'datenschutz', 'agb', 'widerruf'].includes(p.slug));
  return (
    <>
      <PageHeader title="Pages & legal texts" actions={<Link to="/content/pages/new" className="btn btn-dark btn-sm">+ New page</Link>} />
      {todo.length > 0 && <div className="alert alert-warning fs-7">⚖ Before launch in Germany, complete <b>Impressum, Datenschutz, AGB and Widerrufsbelehrung</b> (texts in [brackets] are placeholders). Use a legal-text service (IT-Recht Kanzlei, Händlerbund, eRecht24 Premium) so the texts are updated automatically when the law changes.</div>}
      <div className="card"><div className="table-responsive"><table className="table table-hover">
        <thead><tr><th>Title</th><th>URL</th><th>Where</th><th>Status</th><th>Updated</th><th /></tr></thead>
        <tbody>{items.map((p) => <tr key={p._id} onClick={() => navigate(`/content/pages/${p._id}`)}><td className="fw-semibold">{p.title?.de}</td><td className="fs-7">/page/{p.slug}</td><td className="fs-7">{GROUP[p.showInFooter]}</td><td>{p.active ? '✅' : '⏸'}</td><td className="fs-7">{fmtDate(p.updatedAt)}</td><td className="text-end"><a href={`${SHOP_URL}/de/page/${p.slug}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>↗</a></td></tr>)}</tbody>
      </table></div></div>
    </>
  );
}
