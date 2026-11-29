// Owner: Dan (Home & living, search, overlays)
// Routes here are mounted at /api/home-living in server/index.js.
import express from 'express';

const router = express.Router();

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'home-living' });
});

export default router;
