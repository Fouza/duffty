import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { emptyL } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import LocalizedField from '@components/LocalizedField/LocalizedField.jsx';
import Toggle from '@components/Toggle/Toggle.jsx';

export default function PageEdit() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [p, setP] = useState(isNew ? { title: emptyL(), content: emptyL(), slug: '', showInFooter: 'none', sortOrder: 20, active: true, seo: { title: emptyL(), description: emptyL() } } : null);
  useEffect(() => { if (!isNew) adminApi.fetchPage(id).then(setP); }, [id, isNew]);
  if (!p) return <div className="spinner-border spinner-border-sm" />;
  const save = async () => {
    try { const r = isNew ? await adminApi.createPage(p) : await adminApi.savePage(id, p); dispatch(notify.toast('Page saved')); if (isNew) navigate(`/content/pages/${r._id}`, { replace: true }); else setP(r); } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); }
  };
  return (
    <>
      <PageHeader back="/content/pages" title={isNew ? 'New page' : p.title?.de} actions={<>{!isNew && <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { if (window.confirm('Delete this page?')) { await adminApi.deletePage(id); navigate('/content/pages'); } }}>Delete</button>}<button type="button" className="btn btn-sm btn-dark" onClick={save}>Save</button></>} />
      <div className="row g-3">
        <div className="col-xl-8"><div className="card"><div className="card-body">
          <LocalizedField label="Title" required value={p.title} onChange={(v) => setP({ ...p, title: v })} />
          <LocalizedField label="Content" type="rich" value={p.content} onChange={(v) => setP({ ...p, content: v })} />
        </div></div></div>
        <div className="col-xl-4"><div className="card"><div className="card-body">
          <label className="form-label">URL</label><div className="input-group mb-3"><span className="input-group-text fs-8">/page/</span><input className="form-control" value={p.slug} onChange={(e) => setP({ ...p, slug: e.target.value })} placeholder="auto" /></div>
          <label className="form-label">Show in footer</label>
          <select className="form-select mb-3" value={p.showInFooter} onChange={(e) => setP({ ...p, showInFooter: e.target.value })}><option value="none">No</option><option value="help">Help column</option><option value="brand">Help column (brand pages)</option><option value="legal">Legal column</option></select>
          <label className="form-label">Position</label><input type="number" className="form-control mb-3" value={p.sortOrder} onChange={(e) => setP({ ...p, sortOrder: e.target.value })} />
          <Toggle label="Published" checked={p.active} onChange={(v) => setP({ ...p, active: v })} />
          <hr /><LocalizedField label="Google title" value={p.seo?.title} onChange={(v) => setP({ ...p, seo: { ...p.seo, title: v } })} />
          <LocalizedField label="Google description" type="textarea" rows={2} value={p.seo?.description} onChange={(v) => setP({ ...p, seo: { ...p.seo, description: v } })} />
        </div></div></div>
      </div>
    </>
  );
}
