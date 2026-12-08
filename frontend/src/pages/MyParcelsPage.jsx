import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import Spinner from '../components/Spinner';
import ConfirmDialog from '../components/ConfirmDialog';
import WaybillSelect from '../components/WaybillSelect';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage({ onNotify }) {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [parcelToCancel, setParcelToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  async function fetchParcels() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.getMyParcels(token);
      setParcels(data.parcels || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError('Unable to load your parcels. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchParcels();
  }, [token]);

  // Derived at render time so switching filter never triggers an extra API request
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  function handleRequestCancel(trackingId) {
    const match = parcels.find((item) => item.trackingId === trackingId);
    if (match) {
      setParcelToCancel(match);
    }
  }

  async function handleConfirmCancel() {
    if (!parcelToCancel) return;
    setCancelling(true);
    try {
      const { data } = await api.cancelParcel(parcelToCancel._id, token);
      // Update only the cancelled parcel in state from the server response
      setParcels((prev) =>
        prev.map((item) => (item._id === data.parcel._id ? data.parcel : item))
      );
      onNotify?.(`Waybill ${data.parcel.trackingId} cancelled.`);
      setParcelToCancel(null);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      onNotify?.(err.message || 'Unable to cancel parcel.', 'error');
    } finally {
      setCancelling(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="section-index">02 · SHIPMENT MANIFEST</span>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Live record of your booked consignments, current transit stage, and waybill tariffs.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Parcel
        </Link>
      </div>

      <div className="filter-bar">
        <div className="mono" style={{ fontSize: '0.8rem' }}>
          SHOWING <strong>{filteredParcels.length}</strong> OF{' '}
          <strong>{parcels.length}</strong> WAYBILLS
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <label className="field-label" htmlFor="status-filter" style={{ margin: 0 }}>
            Filter Status
          </label>
          <WaybillSelect
            id="status-filter"
            compact
            value={statusFilter}
            options={STATUS_OPTIONS.map((option) => ({ value: option, label: option }))}
            onChange={setStatusFilter}
          />
        </div>
      </div>

      {loading ? (
        <Spinner label="Retrieving your parcel manifest..." />
      ) : error ? (
        <div className="state-card state-card--error" role="alert">
          <p style={{ margin: 0, fontWeight: 600 }}>{error}</p>
          <button type="button" className="btn btn-sm" onClick={fetchParcels}>
            Retry
          </button>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="state-card">
          <h2 className="panel-title" style={{ margin: 0 }}>
            {parcels.length === 0
              ? 'No parcels yet. The van is idling.'
              : `No ${statusFilter} parcels in this manifest.`}
          </h2>
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
            {parcels.length === 0
              ? 'Book a parcel from an operational hub to generate your first waybill.'
              : 'Pick another status from the filter above to inspect your other dispatches.'}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn btn-primary">
              Book First Parcel
            </Link>
          )}
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleRequestCancel}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(parcelToCancel)}
        title="Cancel Waybill?"
        message={
          parcelToCancel
            ? `Parcel ${parcelToCancel.trackingId} to ${parcelToCancel.destinationCity} will be marked cancelled and held from pickup.`
            : ''
        }
        confirmLabel="Cancel Parcel"
        busy={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setParcelToCancel(null)}
      />
    </section>
  );
}
