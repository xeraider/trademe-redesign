// Express app entry point.
// This is the ONLY file where routers are mounted. Add your feature's
// logic in its own file under server/routes/, not here.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';

import { connectDB } from './db.js';
import homeLivingRouter from './routes/homeLiving.js';
import listingsRouter from './routes/listings.js';
import compareRouter from './routes/compare.js';
import authRouter from './routes/auth.js';

const app = express();
const PORT = process.env.PORT || 5000;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!SESSION_SECRET) {
  throw new Error('SESSION_SECRET is not set. Add a long random value to your .env file.');
}

app.use(cors());
app.use(express.json());
app.set('trust proxy', 1); // Render's proxy handles HTTPS; trust its X-Forwarded-Proto
app.use(session({
  name: 'trademe.sid',
  secret: SESSION_SECRET,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/trademe',
    collectionName: 'sessions',
    ttl: 60 * 60 * 24,
  }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000,
  },
}));

app.get('/', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  const message = databaseConnected
    ? 'Backend is working. MongoDB is connected.'
    : 'Backend is running, but MongoDB is disconnected.';

  return res.type('text/plain').send(message);
});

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

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const requestedStatus = err.statusCode ?? err.status;
  const statusCode = Number.isInteger(requestedStatus)
    && requestedStatus >= 400
    && requestedStatus <= 599
    ? requestedStatus
    : 500;

  if (statusCode >= 500) {
    console.error('[api] request failed:', err);
  }

  return res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error.' : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});

// Connect after starting so the API (and health check) still responds
// if MongoDB isn't running; /api/health reports the DB state.
connectDB().catch((err) => {
  console.error(`[db] connection failed: ${err.message}`);
});
