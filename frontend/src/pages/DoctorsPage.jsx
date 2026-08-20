import { useState, useEffect } from 'react';
import './DoctorsPage.css';

const DoctorsPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/v1/doctors');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        setData(result);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Our Doctors</h1>
      
      {loading && (
        <div className="loading-text">
          Loading doctors...
        </div>
      )}
      
      {error && (
        <div className="error-text">
          Error fetching doctors: {error}
        </div>
      )}
      
      {!loading && !error && (
        <div className="doctors-grid">
          {data.map(doctor => (
            <div key={doctor._id || doctor.id} className="doctor-card">
              <div className="doctor-header">
                <div className="doctor-avatar">
                  {doctor.name.charAt(0)}
                </div>
                <h3 className="doctor-name">{doctor.name}</h3>
              </div>
              <p className="doctor-info">
                <strong>Specialisation:</strong> {doctor.specialisation}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Availability:</strong>{' '}
                <span className={`availability-badge availability-${doctor.available}`}>
                  {doctor.available ? 'Available' : 'Not Available'}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorsPage;

