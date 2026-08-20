import { Link } from 'react-router-dom';
import './Navigation.css';

const Navigation = () => {
  return (
    <nav className="navbar">
      <div className="nav-brand">MedCare Plus</div>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/doctors">Doctors</Link></li>
        <li><Link to="/booking">Book Appointment</Link></li>
      </ul>
    </nav>
  );
};

export default Navigation;
