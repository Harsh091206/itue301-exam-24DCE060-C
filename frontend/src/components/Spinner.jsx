export default function Spinner({ label = 'Fetching manifest...' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="parcel-spinner" aria-hidden="true" />
      <span className="mono" style={{ fontSize: '0.84rem' }}>
        {label}
      </span>
    </div>
  );
}
