export default function Pagination({ page, pages, onChange }) {
  if (!pages || pages < 2) return null;
  return (
    <div className="d-flex justify-content-between align-items-center p-3 fs-7">
      <span className="text-muted-2">Page {page} of {pages}</span>
      <div className="btn-group">
        <button type="button" className="btn btn-sm btn-outline-dark" disabled={page <= 1} onClick={() => onChange(page - 1)}>‹ Prev</button>
        <button type="button" className="btn btn-sm btn-outline-dark" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next ›</button>
      </div>
    </div>
  );
}
