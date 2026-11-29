// Express app entry point.
// This is the ONLY file where routers are mounted. Add your feature's
// logic in its own file under server/routes/, not here.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import { connectDB } from './db.js';
import homeLivingRouter from './routes/homeLiving.js';
import listingsRouter from './routes/listings.js';
import compareRouter from './routes/compare.js';
import authRouter from './routes/auth.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ---- Feature routers (one line per feature) ----
app.use('/api/home-living', homeLivingRouter); // Dan
app.use('/api/listings', listingsRouter); // Sanzhar
app.use('/api/compare', compareRouter); // Janitha
app.use('/api/auth', authRouter); // Tim

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});

// Connect after starting so the API (and health check) still responds
// if MongoDB isn't running; /api/health reports the DB state.
connectDB().catch((err) => {
  console.error(`[db] connection failed: ${err.message}`);
});
