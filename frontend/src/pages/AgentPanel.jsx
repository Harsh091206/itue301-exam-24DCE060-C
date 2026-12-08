import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel({ onNotify }) {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsCacheHeader, setHubsCacheHeader] = useState('');
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  async function loadAgentConsole() {
    setLoading(true);
    setError('');
    try {
      const [hubRes, parcelRes] = await Promise.all([
        api.getHubs(),
        api.getAllParcels(token),
      ]);
      setHubs(hubRes.data.hubs || []);
      setHubsCacheHeader(hubRes.xCache || 'N/A');
      setParcels(parcelRes.data.parcels || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Failed to load agent operations console.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAgentConsole();
  }, [token]);

  async function handleToggleHub(hubId) {
    setBusyId(hubId);
    try {
      const { data } = await api.toggleHub(hubId, token);
      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
      setHubsCacheHeader('INVALIDATED');
      onNotify?.(`Hub ${data.hub.name} is now ${data.hub.isOperational ? 'Operational' : 'Paused'}.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      onNotify?.(err.message || 'Could not update hub status.', 'error');
    } finally {
      setBusyId('');
    }
  }

  async function handleAdvanceParcel(parcel) {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    setBusyId(parcel._id);
    try {
      const { data } = await api.updateParcelStatus(parcel._id, nextStatus, token);
      setParcels((prev) =>
        prev.map((item) => (item._id === data.parcel._id ? data.parcel : item))
      );
      onNotify?.(`${data.parcel.trackingId} moved to ${data.parcel.status}.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      onNotify?.(err.message || 'Status update failed.', 'error');
    } finally {
      setBusyId('');
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = !normalizedQuery
    ? parcels
    : parcels.filter((parcel) => {
        const tracking = String(parcel.trackingId || '').toLowerCase();
        const customerName = String(parcel.customerId?.name || '').toLowerCase();
        const city = String(parcel.destinationCity || '').toLowerCase();
        return (
          tracking.includes(normalizedQuery) ||
          customerName.includes(normalizedQuery) ||
          city.includes(normalizedQuery)
        );
      });

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="section-index">03 · AGENT OPERATIONS</span>
          <h1 className="page-title">Agent Dispatch Panel</h1>
          <p className="page-subtitle">
            Toggle regional hub availability (invalidates hub cache) and advance parcels
            sequentially through the delivery pipeline.
          </p>
        </div>
        <button type="button" className="btn" onClick={loadAgentConsole} disabled={loading}>
          Refresh Console
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading agent dispatch tools..." />
      ) : error ? (
        <div className="state-card state-card--error" role="alert">
          <p style={{ margin: 0 }}>{error}</p>
          <button type="button" className="btn btn-sm" onClick={loadAgentConsole}>
            Retry
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '2rem' }}>
          <div>
            <div className="panel-heading-row">
              <h2 className="panel-title">01 · Regional Hubs</h2>
              <span className="mono" style={{ fontSize: '0.78rem' }}>
                LAST X-CACHE: <strong>{hubsCacheHeader}</strong>
              </span>
            </div>

            <div className="manifest-table-wrap">
              <table className="manifest-table">
                <thead>
                  <tr>
                    <th>Hub Name</th>
                    <th>City</th>
                    <th>Pincode</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hubs.map((hub) => (
                    <tr key={hub._id}>
                      <td style={{ fontWeight: 600 }}>{hub.name}</td>
                      <td>{hub.city}</td>
                      <td className="mono tabular">{hub.pincode}</td>
                      <td className="mono">
                        {hub.isOperational ? 'OPERATIONAL' : 'MAINTENANCE'}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={busyId === hub._id}
                          onClick={() => handleToggleHub(hub._id)}
                        >
                          {busyId === hub._id ? 'Updating...' : 'Toggle Status'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="panel-heading-row">
              <h2 className="panel-title">02 · Parcel Status Updates</h2>
              <span className="mono" style={{ fontSize: '0.78rem' }}>
                FORWARD SEQUENCE ONLY
              </span>
            </div>

            <div className="filter-bar" style={{ marginBottom: '1rem' }}>
              <div className="mono" style={{ fontSize: '0.8rem' }}>
                SHOWING <strong>{filteredParcels.length}</strong> OF{' '}
                <strong>{parcels.length}</strong> PARCELS
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <label className="field-label" htmlFor="agent-parcel-search" style={{ margin: 0 }}>
                  Search
                </label>
                <input
                  id="agent-parcel-search"
                  type="search"
                  className="field-input"
                  style={{ width: '260px', padding: '0.45rem 0.7rem' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tracking ID, customer, or city"
                />
              </div>
            </div>

            <div className="manifest-table-wrap">
              <table className="manifest-table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Customer</th>
                    <th>Destination</th>
                    <th>Current Status</th>
                    <th>Next Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredParcels.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="mono" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--ink-muted)' }}>
                        No matching parcels found for &quot;{searchQuery.trim()}&quot;.
                      </td>
                    </tr>
                  ) : (
                    filteredParcels.map((parcel) => {
                      const currentIdx = FLOW.indexOf(parcel.status);
                      const nextStage =
                        currentIdx !== -1 && currentIdx < FLOW.length - 1
                          ? FLOW[currentIdx + 1]
                          : null;

                      return (
                        <tr key={parcel._id}>
                          <td className="mono" style={{ fontWeight: 700 }}>
                            {parcel.trackingId}
                          </td>
                          <td>{parcel.customerId?.name || 'Customer'}</td>
                          <td>{parcel.destinationCity}</td>
                          <td className="mono">{parcel.status}</td>
                          <td>
                            {nextStage ? (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={busyId === parcel._id}
                                onClick={() => handleAdvanceParcel(parcel)}
                              >
                                {busyId === parcel._id
                                  ? 'Advancing...'
                                  : `Mark ${nextStage}`}
                              </button>
                            ) : (
                              <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                                Finalized
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
