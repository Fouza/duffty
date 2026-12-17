// Pick images from the media library or upload new ones (drag & drop). multiple → array of { url, alt }
import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchMedia, uploadMedia } from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';
import Modal from '@components/Modal/Modal.jsx';
import styles from './ImagePicker.module.scss';

export function UploadZone({ onUploaded, multiple = true }) {
  const dispatch = useDispatch();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    try { const r = await uploadMedia(files); onUploaded(r); dispatch(notify.toast(`${r.length} image(s) uploaded`)); } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); }
    setBusy(false);
  };
  return (
    <div className={`${styles.zone} ${over ? styles.over : ''}`} onClick={() => input.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}>
      <input ref={input} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => upload(e.target.files)} />
      {busy ? <span className="spinner-border spinner-border-sm" /> : <><b>Drop images here</b> or click to upload<div className="fs-8 text-muted-2">JPG, PNG, WebP · resized &amp; converted to WebP automatically</div></>}
    </div>
  );
}

export function MediaLibraryModal({ onPick, onClose, multiple }) {
  const [items, setItems] = useState(null);
  const [selected, setSelected] = useState([]);
  useEffect(() => { fetchMedia().then(setItems); }, []);
  const toggle = (url) => (multiple ? setSelected((s) => (s.includes(url) ? s.filter((x) => x !== url) : [...s, url])) : onPick([url]));
  return (
    <Modal title="Media library" onClose={onClose} size="xl" footer={multiple && <button type="button" className="btn btn-dark" disabled={!selected.length} onClick={() => onPick(selected)}>Add {selected.length} image(s)</button>}>
      <UploadZone onUploaded={(r) => setItems((x) => [...r, ...(x || [])])} />
      <div className={styles.grid}>
        {!items && <span className="spinner-border spinner-border-sm" />}
        {items?.map((m) => (
          <button type="button" key={m._id} className={`${styles.tile} ${selected.includes(m.url) ? styles.sel : ''}`} onClick={() => toggle(m.url)} title={m.filename}><img src={m.url} alt="" loading="lazy" /></button>
        ))}
      </div>
    </Modal>
  );
}

// Single image field
export default function ImagePicker({ label, value, onChange, help }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-3">
      {label && <label className="form-label">{label}</label>}
      <div className="d-flex gap-3 align-items-center">
        <div className={styles.preview}>{value ? <img src={value} alt="" /> : <span>No image</span>}</div>
        <div className="d-grid gap-2">
          <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setOpen(true)}>Choose / upload</button>
          {value && <button type="button" className="btn btn-sm btn-link text-danger p-0" onClick={() => onChange('')}>Remove</button>}
        </div>
      </div>
      {help && <div className="form-text">{help}</div>}
      {open && <MediaLibraryModal onClose={() => setOpen(false)} onPick={([url]) => { onChange(url); setOpen(false); }} />}
    </div>
  );
}

// Product gallery: ordered list, first image = main image
export function GalleryEditor({ images = [], onChange, altPrefix = '' }) {
  const [open, setOpen] = useState(false);
  const move = (i, d) => { const a = [...images]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  return (
    <div>
      <div className={styles.gallery}>
        {images.map((im, i) => (
          <div key={im.url + i} className={styles.gItem}>
            <img src={im.url} alt="" />
            {i === 0 && <span className={styles.main}>Main</span>}
            <div className={styles.gActions}>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Move left">←</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} title="Move right">→</button>
              <button type="button" onClick={() => onChange(images.filter((_, k) => k !== i))} title="Remove">✕</button>
            </div>
          </div>
        ))}
        <button type="button" className={styles.add} onClick={() => setOpen(true)}>+ Add images</button>
      </div>
      <UploadZone onUploaded={(r) => onChange([...images, ...r.map((x) => ({ url: x.url, alt: altPrefix }))])} />
      {open && <MediaLibraryModal multiple onClose={() => setOpen(false)} onPick={(urls) => { onChange([...images, ...urls.map((url) => ({ url, alt: altPrefix }))]); setOpen(false); }} />}
    </div>
  );
}
