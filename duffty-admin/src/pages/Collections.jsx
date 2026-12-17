import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import * as adminApi from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import { emptyL } from '@helpers/format.js';
import PageHeader from '@components/PageHeader/PageHeader.jsx';
import Modal from '@components/Modal/Modal.jsx';
import LocalizedField from '@components/LocalizedField/LocalizedField.jsx';
import ImagePicker from '@components/ImagePicker/ImagePicker.jsx';
import Toggle from '@components/Toggle/Toggle.jsx';

export default function Collections() {
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const load = () => adminApi.fetchCollections().then(setItems);
  useEffect(() => { load(); }, []);
  const save = async () => {
    try { edit._id ? await adminApi.saveCollection(edit._id, edit) : await adminApi.createCollection(edit); setEdit(null); load(); dispatch(notify.toast('Collection saved')); } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); }
  };
  const remove = async (c) => { if (!window.confirm(`Delete collection “${c.name.de}”? Products stay, they are only removed from it.`)) return; await adminApi.deleteCollection(c._id); load(); };
  return (
    <>
      <PageHeader title="Collections" subtitle="Groups of products shown in the menu and on the homepage." actions={<button type="button" className="btn btn-dark btn-sm" onClick={() => setEdit({ name: emptyL(), description: emptyL(), slug: '', image: '', sortOrder: items.length, active: true, showOnHome: true })}>+ New collection</button>} />
      <div className="row g-3">
        {items.map((c) => (
          <div key={c._id} className="col-md-6 col-xl-4"><div className="card h-100">
            <div style={{ height: 160, background: `#111 url(${c.image}) center/cover` }} />
            <div className="card-body">
              <div className="d-flex justify-content-between"><h5 className="fw-bold m-0">{c.name.de}</h5><span className="fs-8 text-muted-2">/{c.slug}</span></div>
              <p className="fs-7 text-muted-2 mt-2">{c.description?.de}</p>
              <div className="fs-8 mb-2">{c.active ? '✅ Active' : '⏸ Hidden'} · {c.showOnHome ? 'On homepage' : 'Not on homepage'} · Order {c.sortOrder}</div>
              <button type="button" className="btn btn-sm btn-outline-dark me-2" onClick={() => setEdit(c)}>Edit</button>
              <button type="button" className="btn btn-sm btn-link text-danger" onClick={() => remove(c)}>Delete</button>
            </div>
          </div></div>
        ))}
      </div>
      {edit && (
        <Modal title={edit._id ? 'Edit collection' : 'New collection'} onClose={() => setEdit(null)} footer={<button type="button" className="btn btn-dark" onClick={save}>Save</button>}>
          <LocalizedField label="Name" required value={edit.name} onChange={(v) => setEdit({ ...edit, name: v })} />
          <LocalizedField label="Description" type="textarea" value={edit.description} onChange={(v) => setEdit({ ...edit, description: v })} />
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">URL</label><input className="form-control" value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} placeholder="auto" /></div>
            <div className="col-md-6"><label className="form-label">Position</label><input type="number" className="form-control" value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: e.target.value })} /></div>
          </div>
          <div className="mt-3"><ImagePicker label="Image" value={edit.image} onChange={(v) => setEdit({ ...edit, image: v })} /></div>
          <Toggle label="Active" checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} />
          <Toggle label="Show on the homepage" checked={edit.showOnHome} onChange={(v) => setEdit({ ...edit, showOnHome: v })} />
        </Modal>
      )}
    </>
  );
}
