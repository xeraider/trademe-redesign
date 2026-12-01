
// Owner: Sanzhar (Listings)
// Routes here are mounted at /api/listings in server/index.js.

import express from 'express';
import { getPopularAuctions } from '../services/auctionService.js';
import Listing from '../models/Listing.js';
import { placeBid } from '../services/bidService.js';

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

// Get similar listings
router.get('/:id/similar', async (req, res, next) => {
    try {
        const listing = await Listing.findOne({
            id: req.params.id
        });

        if (!listing) {
            return res.status(404).json({
                message: 'Listing not found'
            });
        }

        const similarListings = await Listing.find({
            id: { $ne: listing.id },
            categoryPath: listing.categoryPath
        })
            .select('-reservePrice -__v')
            .limit(10);

        res.status(200).json(similarListings);

    } catch (err) {
        next(err);
    }
});


// Place a bid on a listing

router.post('/:id/bids', async (req, res, next) => {
    try {

        // Require authenticated user

        if (!req.user?.id) {
            return res.status(401).json({
                message: 'Please log in to place a bid'
            });
        }

        const result = await placeBid(
            req.params.id,
            req.user.id,
            req.body
        );

        res.status(201).json(result);

    } catch (err) {

        if (err.statusCode) {
            return res.status(err.statusCode).json({
                message: err.message
            });
        }

        next(err);
    }
});

export default router;
