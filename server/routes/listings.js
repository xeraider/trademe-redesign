// Owner: Sanzhar (Listings)
// Routes here are mounted at /api/listings in server/index.js.
import express from 'express';
import { getPopularAuctions } from '../services/auctionService.js';

const router = express.Router();

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'listings' });
});

router.get('/popular', async (req, res, next) => {
  try {
    const auctions = await getPopularAuctions();
    res.json({ auctions });
  } catch (err) {
    next(err);
  }
});

export default router;
