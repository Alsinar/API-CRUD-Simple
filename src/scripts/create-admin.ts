// Creates an admin account, or promotes an existing user to admin.
// Usage: set ADMIN_EMAIL, ADMIN_PASSWORD (and optionally ADMIN_NAME), then `npm run create-admin`
import mongoose from 'mongoose';
import { config } from '../config/env';
import { User } from '../models/user.model';

const run = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Admin' } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set');
  }

  await mongoose.connect(config.mongoUri);

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase().trim() });

  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log(`Promoted existing user ${existing.email} to admin`);
  } else {
    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log(`Created admin user ${admin.email}`);
  }
};

run()
  .catch((err: Error) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
