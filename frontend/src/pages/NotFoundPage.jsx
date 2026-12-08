import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="state-card" style={{ marginTop: '2rem' }}>
      <span className="section-index">404 · MISROUTED WAYBILL</span>
      <h1 className="page-title" style={{ fontSize: '3rem' }}>
        Route Not Found
      </h1>
      <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
        That manifest URL does not match any active desk in SwiftParcel.
      </p>
      <Link to="/" className="btn btn-primary">
        Return to Dispatch Desk
      </Link>
    </section>
  );
}
