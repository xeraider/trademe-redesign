// Owner: Tim (Homepage & login)
// Routes here are mounted at /api/auth in server/index.js.
import express from 'express';

const router = express.Router();

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'auth' });
});

export default router;
