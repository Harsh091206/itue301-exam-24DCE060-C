import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

const HomePage = () => {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState('Loading appointments...');

  useEffect(() => {
    fetch('http://localhost:5000/api/v1/appointments')
      .then(response => {
        if (!response.ok) {
          throw new Error('Could not load appointments');
        }
        return response.json();
      })
      .then(result => {
        // Filter out any appointments where the populated object or name is missing
        const validAppointments = result.filter(
          app => app.patientId && app.patientId.name && app.doctorId && app.doctorId.name
        );
        setAppointments(validAppointments);
        setMessage('');
      })
      .catch(error => setMessage(error.message));
  }, []);

  return (
    <div>
      <h1>Welcome to MedCare Plus</h1>
      <p>Your trusted hospital appointment system.</p>
      
      <h2>Recent Appointments</h2>
      {message && <p>{message}</p>}
      
      {appointments.length === 0 && !message && (
        <p style={{ color: '#475569', fontStyle: 'italic' }}>No appointments found.</p>
      )}
      
      {appointments.map(appointment => (
        <AppointmentCard
          key={appointment._id}
          patientName={appointment.patientId.name}
          doctorName={appointment.doctorId.name}
          date={appointment.date ? appointment.date.slice(0, 10) : 'No Date'}
          timeSlot={appointment.timeSlot}
          status={appointment.status}
        />
      ))}
    </div>
  );
};

export default HomePage;
