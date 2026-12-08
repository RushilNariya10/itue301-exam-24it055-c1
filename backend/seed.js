require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  const existingDoctors = await Doctor.countDocuments();
  if (existingDoctors === 0) {
    await Doctor.insertMany([
      {
        name: 'Dr. Aisha Mehta',
        specialization: 'Cardiology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Patel',
        specialization: 'Orthopedics',
        consultationFee: 700,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'Dermatology',
        consultationFee: 400,
        isAvailable: false,
      },
    ]);
    console.log('Seeded 3 doctors (one with isAvailable: false)');
  } else {
    console.log(`Doctors collection already has ${existingDoctors} documents`);
  }

  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('doctor123', 10);
    await User.create({
      name: 'Dr. Aisha Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Seeded doctor login account: doctor@medislot.com / doctor123');
  } else {
    console.log('Doctor login account already exists');
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
