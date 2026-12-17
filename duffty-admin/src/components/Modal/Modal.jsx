import { useEffect } from 'react';
export default function Modal({ title, onClose, children, footer, size = 'lg' }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, [onClose]);
  return (
    <>
      <div className="modal-backdrop show" />
      <div className="modal show d-block" tabIndex={-1} onClick={onClose}>
        <div className={`modal-dialog modal-${size} modal-dialog-scrollable modal-dialog-centered`} onClick={(e) => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header"><h5 className="modal-title fw-bold">{title}</h5><button type="button" className="btn-close" onClick={onClose} aria-label="Close" /></div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
