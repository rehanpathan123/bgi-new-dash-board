import mongoose from 'mongoose';
import { User } from './src/models/User.model.js';
import { connectDB, disconnectDB } from './src/config/db.js';

const promote = async () => {
  await connectDB();
  const email = 'admin@test.com';
  const user = await User.findOneAndUpdate(
    { email },
    { role: 'super_admin' },
    { new: true }
  );
  if (user) {
    console.log(`User ${email} promoted to super_admin`);
  } else {
    console.log(`User ${email} not found`);
  }
  await disconnectDB();
  process.exit(0);
};

promote();
