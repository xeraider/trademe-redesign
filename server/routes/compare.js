// Owner: Janitha (Comparisons)
// Routes here are mounted at /api/compare in server/index.js.
import express from 'express';
import Listing from '../models/Listing.js';

const router = express.Router();

// Matches the cap in src/hooks/useCompare.js.
const MAX_COMPARE_ITEMS = 3;
const MAX_SIMILAR_ITEMS = 10;
const PUBLIC_FIELDS = '-reservePrice -__v';

// "?ids=a,b,c" → ['a', 'b', 'c'] (trimmed, deduped, capped).
const parseIds = (query) => {
  const raw = typeof query.ids === 'string' ? query.ids : '';
  return [...new Set(raw.split(',').map((id) => id.trim()).filter(Boolean))]
    .slice(0, MAX_COMPARE_ITEMS);
};

const missingIds = (res) =>
  res.status(400).json({ error: 'Provide listing ids to compare, e.g. ?ids=a,b' });

router.get('/ping', (req, res) => {
  res.json({ ok: true, feature: 'compare' });
});

// GET /api/compare?ids=a,b,c
// Returns the requested listings in the order they were asked for.
// Unknown ids are skipped.
router.get('/', async (req, res, next) => {
  try {
    const ids = parseIds(req.query);
    if (ids.length === 0) return missingIds(res);

    const found = await Listing.find({ id: { $in: ids } })
      .select(PUBLIC_FIELDS)
      .lean();

    const byId = new Map(found.map((listing) => [listing.id, listing]));
    const listings = ids.map((id) => byId.get(id)).filter(Boolean);

    res.set('Cache-Control', 'no-store');
    return res.json({ listings });
  } catch (err) {
    return next(err);
  }
});

// GET /api/compare/similar?ids=a,b,c
// Open listings in the same category as any compared listing, leaving out
// the compared listings themselves. Returns a plain array, the same shape as
// /api/listings/:id/similar, so the shared SimilarListings component can use it.
router.get('/similar', async (req, res, next) => {
  try {
    const ids = parseIds(req.query);
    if (ids.length === 0) return missingIds(res);

    const compared = await Listing.find({ id: { $in: ids } })
      .select('categoryPath')
      .lean();

    const categoryPaths = [
      ...new Map(
        compared
          .filter((listing) => listing.categoryPath?.length)
          .map((listing) => [listing.categoryPath.join('>'), listing.categoryPath]),
      ).values(),
    ];

    if (categoryPaths.length === 0) return res.json([]);

    const similar = await Listing.find({
      id: { $nin: ids },
      status: 'open',
      $or: categoryPaths.map((categoryPath) => ({ categoryPath })),
    })
      .select(PUBLIC_FIELDS)
      .sort({ closesAt: 1 }) // closing soonest first
      .limit(MAX_SIMILAR_ITEMS)
      .lean();

    return res.json(similar);
  } catch (err) {
    return next(err);
  }
});

export default router;
