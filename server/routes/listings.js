// Owner: Sanzhar (Listings)
// Routes here are mounted at /api/listings in server/index.js.
import express from 'express';

const router = express.Router();

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'listings' });
});

export default router;
