const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Models
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

// Custom requestLogger middleware
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${req.method}] ${req.path} [${timestamp}]`);
  next();
};

app.use(requestLogger);

// In-memory data (for previous tasks)
let doctors = [
  { id: 1, name: 'Dr. Sarah Connor', specialisation: 'Cardiologist', available: true },
  { id: 2, name: 'Dr. John Smith', specialisation: 'Neurologist', available: false },
  { id: 3, name: 'Dr. Emily Chen', specialisation: 'Pediatrician', available: true }
];

let appointments = [
  { id: 1, patientName: 'Alice Brown', doctorId: 1, date: '2026-08-21', timeSlot: '10:00 AM', status: 'confirmed', reason: 'Routine checkup' }
];

// --- Routes ---

// GET /api/v1/doctors (MongoDB)
app.get('/api/v1/doctors', async (req, res, next) => {
  try {
    const result = await Doctor.find();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/appointments (MongoDB)
app.get('/api/v1/appointments', async (req, res, next) => {
  try {
    const result = await Appointment.find()
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialisation');
      
    // Filter out orphaned appointments (where patient or doctor was deleted)
    const validAppointments = result.filter(
      appointment => appointment.patientId != null && appointment.doctorId != null
    );
    
    res.status(200).json(validAppointments);
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/appointments (In-memory)
app.post('/api/v1/appointments', (req, res, next) => {
  try {
    const { patientName, doctorId, date, timeSlot, status, reason } = req.body;
    
    if (!patientName || !doctorId || !date || !timeSlot) {
      const error = new Error('Missing required fields');
      error.status = 400;
      throw error;
    }

    const newAppointment = {
      id: appointments.length + 1,
      patientName,
      doctorId,
      date,
      timeSlot,
      status: status || 'pending',
      reason: reason || ''
    };

    appointments.push(newAppointment);
    res.status(201).json(newAppointment);
  } catch (error) {
    next(error);
  }
});

// Save a complete booking in MongoDB
app.post('/api/v1/bookings', async (req, res, next) => {
  try {
    const { patientName, patientEmail, doctorName, date, timeSlot, reason } = req.body;

    if (!patientName || !patientEmail || !doctorName || !date || !timeSlot) {
      const error = new Error('Patient name, email, doctor, date and time slot are required');
      error.status = 400;
      throw error;
    }

    let patient = await Patient.findOne({ email: patientEmail });
    if (!patient) {
      patient = await Patient.create({
        name: patientName,
        email: patientEmail
      });
    }

    let doctor = await Doctor.findOne({ name: doctorName });
    if (!doctor) {
      const doctorFromList = doctors.find(item => item.name === doctorName);
      if (!doctorFromList) {
        const error = new Error('Doctor was not found');
        error.status = 400;
        throw error;
      }

      doctor = await Doctor.create({
        name: doctorFromList.name,
        specialisation: doctorFromList.specialisation,
        available: doctorFromList.available
      });
    }

    const appointment = await Appointment.create({
      patientId: patient._id,
      doctorId: doctor._id,
      date,
      timeSlot,
      reason
    });

    res.status(201).json({
      success: true,
      message: 'Appointment saved in MongoDB',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
});

// Task 5: POST /api/v1/patients (MongoDB Testing)
// Demonstrates Mongoose schema working and validation failures
app.post('/api/v1/patients', async (req, res, next) => {
  try {
    const patientData = req.body;
    const newPatient = new Patient(patientData);
    const savedPatient = await newPatient.save();
    res.status(201).json({
      success: true,
      data: savedPatient
    });
  } catch (error) {
    next(error);
  }
});

// Route for testing unhandled errors
app.get('/api/v1/error', (req, res, next) => {
  next(new Error('Simulated unhandled server error'));
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack); // Log for server debugging
  
  // Handle Mongoose Validation Error (Task 5 Requirement)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: messages
      }
    });
  }

  // Handle Mongoose Duplicate Key Error (e.g. unique email)
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Duplicate value entered for a unique field',
      }
    });
  }
  
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      statusCode: statusCode
    }
  });
});

const seedDoctors = async () => {
  for (const doctor of doctors) {
    const exists = await Doctor.findOne({ name: doctor.name });
    if (!exists) {
      await Doctor.create({
        name: doctor.name,
        specialisation: doctor.specialisation,
        available: doctor.available
      });
    }
  }
};

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await seedDoctors();
    console.log('Doctors are ready in MongoDB');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
  });

