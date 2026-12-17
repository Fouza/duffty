// Edits an array of items (slides, FAQ, banners): add, remove, move up/down
export default function ListEditor({ items = [], onChange, renderItem, newItem, addLabel = 'Add', itemTitle }) {
  const update = (i, v) => onChange(items.map((x, k) => (k === i ? v : x)));
  const move = (i, d) => { const a = [...items]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  return (
    <div>
      {items.map((item, i) => (
        <div key={i} className="card mb-3">
          <div className="card-header d-flex justify-content-between align-items-center py-2">
            <span className="fs-7">{itemTitle ? itemTitle(item, i) : `#${i + 1}`}</span>
            <div className="btn-group btn-group-sm">
              <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, -1)} disabled={i === 0} title="Move up">↑</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Move down">↓</button>
              <button type="button" className="btn btn-outline-danger" onClick={() => onChange(items.filter((_, k) => k !== i))} title="Remove">✕</button>
            </div>
          </div>
          <div className="card-body">{renderItem(item, (v) => update(i, v), i)}</div>
        </div>
      ))}
      <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => onChange([...items, newItem()])}>+ {addLabel}</button>
    </div>
  );
}
