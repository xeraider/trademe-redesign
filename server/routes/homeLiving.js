// Owner: Dan (Home & living, search, overlays)
// Routes here are mounted at /api/home-living in server/index.js.
import express from 'express';
import Listing from '../models/Listing.js'; // Sanzhar's shared model (read only)

const router = express.Router();

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'home-living' });
});

// "Furniture to get you started" on the Home & living page.
// Open Home & living listings, popular first. Returns the same listing shape
// as /api/listings/:id so Sanzhar's card can take it as-is later.
router.get('/featured', async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 2, 1), 12);

    const listings = await Listing.find({
      categoryPath: 'Home & living',
      status: 'open',
    })
      .sort({ isPopular: -1, listingNumber: 1 })
      .limit(limit)
      .select('-reservePrice -__v');

    res.json({ listings });
  } catch (err) {
    next(err);
  }
});

export default router;
