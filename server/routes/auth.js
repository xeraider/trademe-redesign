// Owner: Tim (Homepage & login)
// Routes here are mounted at /api/auth in server/index.js.
import express from 'express';
import bcrypt from 'bcryptjs';
import requireAuth from '../middleware/requireAuth.js';
import User from '../models/User.js';

const router = express.Router();

const createSession = async (req, userId) => {
  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });

  req.session.userId = userId;

  await new Promise((resolve, reject) => {
    req.session.save((error) => (error ? reject(error) : resolve()));
  });
};

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'auth' });
});

router.post('/login', async (req, res, next) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() })
      .select('+passwordHash');

    const passwordMatches = user
      ? await bcrypt.compare(password, user.passwordHash).catch(() => false)
      : false;

    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    await createSession(req, user.id);

    return res.json({
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/register', async (req, res, next) => {
  const email = typeof req.body?.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  const password = req.body?.password;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ error: 'Password must be 72 bytes or fewer.' });
  }

  try {
    const existingUser = await User.findOne({ email }).select('_id').lean();
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, passwordHash });

    await createSession(req, user.id);

    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    return next(error);
  }
});

router.post('/logout', (req, res, next) => {
  const clearSessionCookie = () => res.clearCookie('trademe.sid', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  if (!req.session) {
    clearSessionCookie();
    return res.status(200).json({ message: 'Logged out successfully.' });
  }

  return req.session.destroy((error) => {
    clearSessionCookie();
    if (error) return next(error);

    return res.status(200).json({ message: 'Logged out successfully.' });
  });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

export default router;
