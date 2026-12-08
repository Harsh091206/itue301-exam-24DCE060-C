import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { calculateCharge } from '../utils/calculateCharge';
import Spinner from '../components/Spinner';
import WaybillSelect from '../components/WaybillSelect';

const SUGGESTED_CITIES = [
  'Ahmedabad',
  'Bengaluru',
  'Chennai',
  'Delhi',
  'Hyderabad',
  'Indore',
  'Jaipur',
  'Kolkata',
  'Mumbai',
  'Pune',
  'Rajkot',
  'Surat',
  'Vadodara',
];

export default function BookParcelPage({ onNotify }) {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [weightKg, setWeightKg] = useState('1.5');
  const [serviceType, setServiceType] = useState('standard');
  const cityWrapperRef = useRef(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookedParcel, setBookedParcel] = useState(null);

  // Derived directly during render from controlled state (never stored in separate state)
  const estimatedCharge = calculateCharge(weightKg, serviceType);

  async function loadHubs() {
    setHubsLoading(true);
    setHubsError('');
    try {
      const { data } = await api.getHubs();
      const operationalHubs = (data.hubs || []).filter((hub) => hub.isOperational);
      setHubs(operationalHubs);
      if (operationalHubs.length > 0 && !originHubId) {
        setOriginHubId(operationalHubs[0]._id);
      }
    } catch (err) {
      setHubsError(err.message || 'Could not load operational hubs.');
    } finally {
      setHubsLoading(false);
    }
  }

  useEffect(() => {
    loadHubs();
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (cityWrapperRef.current && !cityWrapperRef.current.contains(e.target)) {
        setCityMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCities = SUGGESTED_CITIES.filter((city) =>
    city.toLowerCase().includes(destinationCity.trim().toLowerCase())
  );

  const hubOptions = hubs.map((hub) => ({
    value: hub._id,
    label: `${hub.city} — ${hub.name}`,
    tag: hub.pincode,
  }));

  function validateBooking() {
    const errors = {};
    if (!originHubId) {
      errors.originHubId = 'Select an operational origin hub';
    }
    if (!destinationCity.trim()) {
      errors.destinationCity = 'Destination city is required';
    }
    const numericWeight = Number(weightKg);
    if (!Number.isFinite(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
      errors.weightKg = 'Weight must be between 0.1 kg and 30 kg';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');

    if (!validateBooking()) return;

    setSubmitting(true);
    try {
      const { data } = await api.bookParcel(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
        token
      );
      setBookedParcel(data.parcel);
      setDestinationCity('');
      onNotify?.(`Waybill ${data.parcel.trackingId} booked.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setSubmitError(err.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="section-index">01 · NEW SHIPMENT</span>
          <h1 className="page-title">Book Parcel Waybill</h1>
          <p className="page-subtitle">
            Complete the consignment form below. Only currently operational origin hubs are
            listed for pickup.
          </p>
        </div>
        <Link to="/my-parcels" className="btn">
          View My Parcels
        </Link>
      </div>

      <div className="split-grid">
        <div className="waybill-panel">
          <div className="panel-heading-row">
            <h2 className="panel-title">Consignment Details</h2>
            <span className="mono" style={{ fontSize: '0.75rem' }}>
              FORM WB-204
            </span>
          </div>

          {hubsLoading ? (
            <Spinner label="Loading operational dispatch hubs..." />
          ) : hubsError ? (
            <div className="state-card state-card--error">
              <p style={{ margin: 0 }}>{hubsError}</p>
              <button type="button" className="btn btn-sm" onClick={loadHubs}>
                Retry Hub List
              </button>
            </div>
          ) : (
            <form className="form-grid" onSubmit={handleSubmit} noValidate>
              {submitError && (
                <div className="alert-banner" role="alert">
                  {submitError}
                </div>
              )}

              <div className="field-group">
                <label className="field-label" htmlFor="origin-hub">
                  Origin Hub (Operational Only)
                </label>
                <WaybillSelect
                  id="origin-hub"
                  value={originHubId}
                  options={hubOptions}
                  placeholder="No operational hubs available"
                  onChange={setOriginHubId}
                />
                {fieldErrors.originHubId && (
                  <span className="field-error">{fieldErrors.originHubId}</span>
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="destination-city">
                  Destination City
                </label>
                <div className="waybill-dropdown" ref={cityWrapperRef}>
                  <input
                    id="destination-city"
                    type="text"
                    autoComplete="off"
                    className="field-input"
                    value={destinationCity}
                    onFocus={() => setCityMenuOpen(true)}
                    onChange={(e) => {
                      setDestinationCity(e.target.value);
                      setCityMenuOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setCityMenuOpen(false);
                      }
                    }}
                    placeholder="Type or pick a city (e.g. Mumbai, Pune)"
                  />
                  {cityMenuOpen && filteredCities.length > 0 && (
                    <ul
                      className="waybill-dropdown-menu"
                      role="listbox"
                      aria-label="Suggested destination cities"
                    >
                      <li className="waybill-dropdown-header">Suggested Dispatch Cities</li>
                      {filteredCities.map((city) => {
                        const isSelected =
                          city.toLowerCase() === destinationCity.trim().toLowerCase();
                        return (
                          <li key={city} role="option" aria-selected={isSelected}>
                            <button
                              type="button"
                              className={`waybill-dropdown-item ${isSelected ? 'selected' : ''}`}
                              onClick={() => {
                                setDestinationCity(city);
                                setCityMenuOpen(false);
                              }}
                            >
                              <span>{city}</span>
                              <span className="waybill-dropdown-tag">CITY</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
                {fieldErrors.destinationCity && (
                  <span className="field-error">{fieldErrors.destinationCity}</span>
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="weight-kg">
                  Parcel Weight (kg · 0.1 to 30)
                </label>
                <input
                  id="weight-kg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  className="field-input mono tabular"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
                {fieldErrors.weightKg && (
                  <span className="field-error">{fieldErrors.weightKg}</span>
                )}
              </div>

              <div className="field-group">
                <span className="field-label">Service Tier</span>
                <div className="service-toggle">
                  <label
                    className={`service-option ${serviceType === 'standard' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="serviceType"
                      value="standard"
                      checked={serviceType === 'standard'}
                      onChange={(e) => setServiceType(e.target.value)}
                    />
                    <span className="mono" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                      STANDARD (1.0×)
                    </span>
                    <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                      2–4 business days
                    </span>
                  </label>

                  <label
                    className={`service-option ${serviceType === 'express' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="serviceType"
                      value="express"
                      checked={serviceType === 'express'}
                      onChange={(e) => setServiceType(e.target.value)}
                    />
                    <span className="mono" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                      EXPRESS (1.5×)
                    </span>
                    <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                      Priority next-day air/road
                    </span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || hubs.length === 0}
              >
                {submitting ? 'Generating Waybill...' : 'Confirm & Issue Waybill'}
              </button>
            </form>
          )}
        </div>

        <aside style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="charge-stamp-box">
            <span className="meta-label">LIVE TARIFF CALCULATION</span>
            <div className="charge-figure tabular">
              Estimated charge:{' '}
              <span className="charge-accent">₹{estimatedCharge}</span>
            </div>
            <p className="mono" style={{ margin: '0.35rem 0 0', fontSize: '0.76rem' }}>
              Formula: round((50 + 20 × {Number(weightKg) || 0}) ×{' '}
              {serviceType === 'express' ? '1.5' : '1.0'})
            </p>
          </div>

          {bookedParcel && (
            <div className="success-banner" role="status">
              <span className="meta-label" style={{ color: '#14532d' }}>
                WAYBILL ISSUED
              </span>
              <h3
                className="mono"
                style={{ margin: '0.3rem 0', fontSize: '1.2rem', fontWeight: 700 }}
              >
                {bookedParcel.trackingId}
              </h3>
              <p style={{ margin: '0 0 0.85rem', fontSize: '0.9rem' }}>
                Dispatched to <strong>{bookedParcel.destinationCity}</strong> ·{' '}
                {bookedParcel.weightKg} kg · Server tariff{' '}
                <strong className="mono">₹{bookedParcel.charge}</strong>
              </p>
              <Link to="/my-parcels" className="btn btn-ink btn-sm">
                Track in My Parcels
              </Link>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
