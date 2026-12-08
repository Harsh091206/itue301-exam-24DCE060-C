require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const { calculateCharge } = require('../utils/calculateCharge');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      Customer.deleteMany({}),
      Hub.deleteMany({}),
      Parcel.deleteMany({}),
    ]);

    const customerPassword = await bcrypt.hash('Customer@123', 10);
    const agentPassword = await bcrypt.hash('Agent@123', 10);

    const [aarav, meera, agent] = await Customer.create([
      {
        name: 'Aarav Desai',
        email: 'aarav.desai@swiftparcel.in',
        password: customerPassword,
        phone: '9825041122',
        role: 'customer',
      },
      {
        name: 'Meera Patel',
        email: 'meera.patel@swiftparcel.in',
        password: customerPassword,
        phone: '9879012345',
        role: 'customer',
      },
      {
        name: 'Rohan Kulkarni',
        email: 'agent@swiftparcel.in',
        password: agentPassword,
        phone: '9909988776',
        role: 'agent',
      },
    ]);

    const hubs = await Hub.create([
      {
        name: 'Navrangpura Central Dispatch',
        city: 'Ahmedabad',
        pincode: '380009',
        isOperational: true,
      },
      {
        name: 'Alkapuri Sorting Depot',
        city: 'Vadodara',
        pincode: '390007',
        isOperational: true,
      },
      {
        name: 'Ring Road Textile Terminal',
        city: 'Surat',
        pincode: '395002',
        isOperational: true,
      },
      {
        name: 'Kalawad Maintenance Annex',
        city: 'Rajkot',
        pincode: '360005',
        isOperational: false,
      },
    ]);

    const sampleParcels = [
      {
        trackingId: 'SP1733640101401',
        customerId: aarav._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Mumbai',
        weightKg: 2.0,
        serviceType: 'express',
        charge: calculateCharge(2.0, 'express'),
        status: 'booked',
      },
      {
        trackingId: 'SP1733640101402',
        customerId: aarav._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Pune',
        weightKg: 4.5,
        serviceType: 'standard',
        charge: calculateCharge(4.5, 'standard'),
        status: 'in-transit',
      },
      {
        trackingId: 'SP1733640101403',
        customerId: aarav._id,
        originHubId: hubs[2]._id,
        destinationCity: 'Jaipur',
        weightKg: 1.2,
        serviceType: 'express',
        charge: calculateCharge(1.2, 'express'),
        status: 'out-for-delivery',
      },
      {
        trackingId: 'SP1733640101404',
        customerId: aarav._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Bengaluru',
        weightKg: 3.0,
        serviceType: 'standard',
        charge: calculateCharge(3.0, 'standard'),
        status: 'delivered',
      },
      {
        trackingId: 'SP1733640101405',
        customerId: aarav._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Indore',
        weightKg: 0.8,
        serviceType: 'standard',
        charge: calculateCharge(0.8, 'standard'),
        status: 'cancelled',
      },
      {
        trackingId: 'SP1733640101406',
        customerId: meera._id,
        originHubId: hubs[2]._id,
        destinationCity: 'Ahmedabad',
        weightKg: 5.0,
        serviceType: 'express',
        charge: calculateCharge(5.0, 'express'),
        status: 'booked',
      },
    ];

    await Parcel.create(sampleParcels);

    console.log('\nSeed completed successfully.');
    console.log('-------------------------------------------');
    console.log('Test Customer 1 : aarav.desai@swiftparcel.in / Customer@123');
    console.log('Test Customer 2 : meera.patel@swiftparcel.in / Customer@123');
    console.log('Test Agent      : agent@swiftparcel.in       / Agent@123');
    console.log(`Seeded ${hubs.length} hubs (1 non-operational) and ${sampleParcels.length} parcels.`);
    console.log('-------------------------------------------\n');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
