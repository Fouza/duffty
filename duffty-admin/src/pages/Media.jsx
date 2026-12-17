import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchMedia, deleteMedia } from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { fmtDate } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import { UploadZone } from '@components/ImagePicker/ImagePicker.jsx';

export default function Media() {
  const dispatch = useDispatch();
  const [items, setItems] = useState(null);
  const load = () => fetchMedia().then(setItems);
  useEffect(() => { load(); }, []);
  const copy = (url) => { navigator.clipboard.writeText(url); dispatch(notify.toast('URL copied')); };
  return (
    <>
      <PageHeader title="Media library" subtitle="All images. They are optimised (WebP, max 1800 px) when uploaded." />
      <UploadZone onUploaded={load} />
      <div className="row g-3 mt-1">
        {items?.map((m) => (
          <div key={m._id} className="col-6 col-md-3 col-xl-2"><div className="card h-100">
            <div style={{ aspectRatio: '1', background: `#111 url(${m.url}) center/cover` }} />
            <div className="card-body p-2 fs-8"><div className="text-truncate" title={m.filename}>{m.filename}</div><div className="text-muted-2">{m.width}×{m.height} · {Math.round((m.size || 0) / 1024)} KB · {fmtDate(m.uploadDate)}</div>
              <div className="d-flex gap-2 mt-1"><button type="button" className="btn btn-link btn-sm p-0" onClick={() => copy(m.url)}>Copy URL</button><button type="button" className="btn btn-link btn-sm p-0 text-danger" onClick={async () => { if (window.confirm('Delete this image? Products or slides that use it will show an empty image.')) { await deleteMedia(m._id); load(); } }}>Delete</button></div>
            </div>
          </div></div>
        ))}
      </div>
    </>
  );
}
