export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <div className="dialog-box">
        <span className="section-index">CONFIRM ACTION</span>
        <h2 id="dialog-title" className="panel-title" style={{ marginBottom: '0.5rem' }}>
          {title}
        </h2>
        <p style={{ margin: '0 0 1.35rem', color: 'var(--ink-muted)' }}>{message}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button type="button" className="btn" onClick={onCancel} disabled={busy}>
            Keep Parcel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Cancelling...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
