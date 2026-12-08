import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  function linkClass(path) {
    return `nav-link ${location.pathname === path ? 'active' : ''}`;
  }

  return (
    <header className="dispatch-nav">
      <div className="dispatch-nav-inner">
        <Link to={token ? '/my-parcels' : '/'} className="brand-mark">
          <span className="brand-stamp">SP-01</span>
          <span className="brand-title">SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          {!token && (
            <Link to="/" className={linkClass('/')}>
              Login
            </Link>
          )}
          {token && (
            <>
              <Link to="/book" className={linkClass('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={linkClass('/my-parcels')}>
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className={linkClass('/agent')}>
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-chip">
              {customer?.name || 'User'} · {role}
            </span>
            <button type="button" className="btn btn-sm" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
