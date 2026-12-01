// Owner: Tim (Homepage & login)
// Routes here are mounted at /api/auth in server/index.js.
import express from 'express';
import bcrypt from 'bcryptjs';
import requireAuth from '../middleware/requireAuth.js';
import User from '../models/User.js';

const router = express.Router();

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

    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => (error ? reject(error) : resolve()));
    });
    req.session.userId = user.id;
    await new Promise((resolve, reject) => {
      req.session.save((error) => (error ? reject(error) : resolve()));
    });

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
