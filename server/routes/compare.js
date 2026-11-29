// Owner: Janitha (Comparisons)
// Routes here are mounted at /api/compare in server/index.js.
import express from 'express';

const router = express.Router();

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'compare' });
});

export default router;
