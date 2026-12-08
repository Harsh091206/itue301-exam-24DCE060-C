import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ onNotify }) {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  function validateForm() {
    const errors = {};
    if (mode === 'register' && !name.trim()) {
      errors.name = 'Full name is required';
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address';
    }
    if (!password || password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (mode === 'register') {
        await api.register({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
        onNotify?.('Account created. Sign in to dispatch your first parcel.');
        setMode('login');
        setPassword('');
      } else {
        const { data } = await api.login({
          email: email.trim(),
          password,
        });
        login(data.token, data.customer);
        onNotify?.(`Signed in as ${data.customer.name}`);
        navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setServerError(err.message || 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setFieldErrors({});
    setServerError('');
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="section-index">00 · DISPATCH GATEWAY</span>
          <h1 className="page-title">Regional Freight &amp; Waybill Desk</h1>
          <p className="page-subtitle">
            Book hub-to-city dispatches, inspect live waybill status, and coordinate regional
            courier handoffs without spreadsheet guesswork.
          </p>
        </div>
        <div className="mono" style={{ fontSize: '0.78rem', textAlign: 'right' }}>
          TARIFF BASE: ₹50 + ₹20/KG
          <br />
          EXPRESS MULTIPLIER: 1.5×
        </div>
      </div>

      <div className="split-grid">
        <div className="waybill-panel waybill-panel--dashed">
          <div className="panel-heading-row">
            <h2 className="panel-title">01 · Dispatch Rules</h2>
            <span className="mono" style={{ fontSize: '0.75rem' }}>
              GUJARAT CORRIDOR
            </span>
          </div>

          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ borderBottom: '1px solid var(--rule)', paddingBottom: '0.85rem' }}>
              <span className="meta-label">01 / Transparent Pricing</span>
              <p style={{ margin: '0.25rem 0 0' }}>
                Every waybill is calculated from exact parcel weight (0.1 kg to 30 kg) and
                verified on the dispatch server before printing a tracking number.
              </p>
            </div>
            <div style={{ borderBottom: '1px solid var(--rule)', paddingBottom: '0.85rem' }}>
              <span className="meta-label">02 / Deterministic Handoffs</span>
              <p style={{ margin: '0.25rem 0 0' }}>
                Parcels move strictly in sequence: booked → in-transit → out-for-delivery →
                delivered. Only booked dispatches may be cancelled.
              </p>
            </div>
            <div>
              <span className="meta-label">03 / Seeded Desk Accounts</span>
              <p className="mono" style={{ margin: '0.35rem 0 0', fontSize: '0.8rem' }}>
                Customer: aarav.desai@swiftparcel.in / Customer@123
                <br />
                Agent: agent@swiftparcel.in / Agent@123
              </p>
            </div>
          </div>
        </div>

        <div className="waybill-panel">
          <div className="panel-heading-row">
            <h2 className="panel-title">
              {mode === 'login' ? '02 · Sign In' : '02 · Register Customer'}
            </h2>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'login' ? 'btn-ink' : ''}`}
                onClick={() => switchMode('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'register' ? 'btn-ink' : ''}`}
                onClick={() => switchMode('register')}
              >
                Register
              </button>
            </div>
          </div>

          {serverError && (
            <div className="alert-banner" role="alert" style={{ marginBottom: '1rem' }}>
              {serverError}
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="field-group">
                <label className="field-label" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="field-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kavya Shah"
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav.desai@swiftparcel.in"
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="field-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
              {fieldErrors.password && (
                <span className="field-error">{fieldErrors.password}</span>
              )}
            </div>

            {mode === 'register' && (
              <div className="field-group">
                <label className="field-label" htmlFor="auth-phone">
                  Phone Number (Optional)
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  className="field-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9825041122"
                />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: '0.35rem' }}
            >
              {loading
                ? mode === 'login'
                  ? 'Verifying credentials...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Open Dispatch Desk'
                  : 'Create Customer Account'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
