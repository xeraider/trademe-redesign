// Seed script placeholder. Run with: npm run seed
import { connectDB, disconnectDB } from './db.js';

try {
  await connectDB();
  console.log('[seed] no seed data yet');
} catch (err) {
  console.error(`[seed] failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
