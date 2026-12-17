export default function Spinner({ full }) {
  return <div className={`d-flex justify-content-center align-items-center ${full ? 'py-5 my-5' : 'py-4'}`}><div className="spinner-border spinner-border-sm text-dark" role="status" /></div>;
}
