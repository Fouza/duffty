export default function Toggle({ label, checked, onChange, help }) {
  return (
    <div className="form-check form-switch mb-2">
      <input className="form-check-input" type="checkbox" role="switch" checked={!!checked} onChange={(e) => onChange(e.target.checked)} id={label} />
      <label className="form-check-label fw-semibold fs-7" htmlFor={label}>{label}</label>
      {help && <div className="form-text mt-0">{help}</div>}
    </div>
  );
}
