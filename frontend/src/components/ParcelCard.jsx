// Colour-map object for semantic status pill styling (ink-printed badge aesthetic)
const STATUS_STYLES = {
  booked: {
    label: 'booked',
    backgroundColor: 'var(--status-booked-bg)',
    color: 'var(--status-booked-fg)',
  },
  'in-transit': {
    label: 'in-transit',
    backgroundColor: 'var(--status-transit-bg)',
    color: 'var(--status-transit-fg)',
  },
  'out-for-delivery': {
    label: 'out-for-delivery',
    backgroundColor: 'var(--status-ofd-bg)',
    color: 'var(--status-ofd-fg)',
  },
  delivered: {
    label: 'delivered',
    backgroundColor: 'var(--status-delivered-bg)',
    color: 'var(--status-delivered-fg)',
  },
  cancelled: {
    label: 'cancelled',
    backgroundColor: 'var(--status-cancelled-bg)',
    color: 'var(--status-cancelled-fg)',
  },
};

const FLOW_STEPS = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function BarcodeStripe({ value }) {
  const bars = [];
  let cursor = 0;
  const seed = String(value || 'SP000000');
  for (let i = 0; i < seed.length; i += 1) {
    const code = seed.charCodeAt(i);
    const width = (code % 3) + 1;
    bars.push({ x: cursor, w: width });
    cursor += width + ((code % 2) + 1.5);
  }
  return (
    <svg
      className="barcode-svg"
      viewBox={`0 0 ${Math.max(cursor, 60)} 18`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y="0" width={bar.w} height="18" fill="#16130f" />
      ))}
    </svg>
  );
}

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_STYLES[status] || STATUS_STYLES.booked;
  const currentStepIdx = FLOW_STEPS.indexOf(status);

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div className="tracking-block">
          <span className="meta-label">Waybill No.</span>
          <span className="tracking-id">{trackingId}</span>
          <BarcodeStripe value={trackingId} />
        </div>

        <div className="badge-stack">
          <span
            className="status-pill"
            style={{
              backgroundColor: statusStyle.backgroundColor,
              color: statusStyle.color,
            }}
          >
            {statusStyle.label}
          </span>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
      </div>

      <div className="parcel-meta-grid">
        <div>
          <span className="meta-label">Destination</span>
          <span className="meta-value">{destinationCity}</span>
        </div>
        <div>
          <span className="meta-label">Service</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div>
          <span className="meta-label">Weight</span>
          <span className="meta-value mono tabular">{weightKg} kg</span>
        </div>
        <div>
          <span className="meta-label">Tariff</span>
          <span className="meta-value mono tabular">₹{charge}</span>
        </div>
      </div>

      <div className="progress-rail" aria-label={`Progress: ${status}`}>
        {FLOW_STEPS.map((step, idx) => {
          let stepState = '';
          if (status === 'cancelled') {
            stepState = 'cancelled';
          } else if (idx < currentStepIdx) {
            stepState = 'done';
          } else if (idx === currentStepIdx) {
            stepState = 'current';
          }
          return (
            <div key={step} className={`rail-step ${stepState}`}>
              <div className="rail-bar" />
              <span className="rail-label">{step.replace(/-/g, ' ')}</span>
            </div>
          );
        })}
      </div>

      <div className="parcel-card-footer">
        <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
          {status === 'booked' ? 'Awaiting hub pickup' : `Stage: ${status}`}
        </span>

        {status === 'booked' && typeof onCancel === 'function' && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
