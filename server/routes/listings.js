
// Owner: Sanzhar (Listings)
// Routes here are mounted at /api/listings in server/index.js.

import express from 'express';
import { getPopularAuctions } from '../services/auctionService.js';
import Listing from '../models/Listing.js';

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

// Get a single listing by ID
router.get('/:id', async (req, res, next) => {
    try {
        const listing = await Listing.findOne({
            id: req.params.id
        }).select('-reservePrice -__v');

        if (!listing) {
            return res.status(404).json({
                message: 'Listing not found'
            });
        }

        res.status(200).json(listing);

    } catch (err) {
        next(err);
    }
});

export default router;
