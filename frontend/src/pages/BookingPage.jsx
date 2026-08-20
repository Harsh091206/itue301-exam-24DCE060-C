import { useState, useEffect } from 'react';
import './BookingPage.css';

const BookingPage = () => {
  const [formData, setFormData] = useState({
    patientName: '',
    patientEmail: '',
    doctorName: '',
    date: '',
    timeSlot: '',
    reason: ''
  });
  const [message, setMessage] = useState('');
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/v1/doctors')
      .then(response => response.json())
      .then(result => setDoctors(result))
      .catch(() => setMessage('Could not load doctors'));
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage('Saving appointment...');

    fetch('http://localhost:5000/api/v1/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Could not save appointment');
        }
        return response.json();
      })
      .then(result => {
        setMessage(result.message);
      })
      .catch(error => {
        setMessage(error.message);
      });
  };

  const isSuccessMessage = message.includes('success') || message.includes('saved');

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Book an Appointment</h1>
      
      <div className="booking-page-container">
        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-group">
            <label>Patient Name:</label><br />
            <input 
              type="text" 
              name="patientName" 
              value={formData.patientName} 
              onChange={handleChange} 
              required 
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Doctor Name:</label><br />
            <select
              name="doctorName" 
              value={formData.doctorName} 
              onChange={handleChange} 
              className="form-input"
              required
            >
              <option value="">Select a doctor</option>
              {doctors.map(doctor => (
                <option key={doctor._id} value={doctor.name}>
                  {doctor.name} - {doctor.specialisation}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Patient Email:</label><br />
            <input
              type="email"
              name="patientEmail"
              value={formData.patientEmail}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Date:</label><br />
            <input 
              type="date" 
              name="date" 
              value={formData.date} 
              onChange={handleChange} 
              required 
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Time Slot:</label><br />
            <input 
              type="time" 
              name="timeSlot" 
              value={formData.timeSlot} 
              onChange={handleChange} 
              required 
              className="form-input"
            />
          </div>
          <button type="submit" className="submit-btn">
            Submit Booking
          </button>
        </form>

        <div className="preview-container">
          {message && (
            <div className={`message-box ${isSuccessMessage ? 'message-success' : 'message-error'}`}>
              {message}
            </div>
          )}

          <div className="live-preview-box">
            <h3>Live Preview</h3>
            <div className="live-preview-content">
              <p className="live-preview-item">
                <strong>Patient Name:</strong> <br/>
                <span className="live-preview-value">{formData.patientName || 'Not entered yet'}</span>
              </p>
              <p className="live-preview-item">
                <strong>Selected Doctor:</strong> <br/>
                <span className="live-preview-value">{formData.doctorName || 'None selected'}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;

