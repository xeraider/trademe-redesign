
// Owner: Sanzhar (Listings)
// Routes here are mounted at /api/listings in server/index.js.

import express from 'express';

import { getPopularAuctions } from '../services/auctionService.js';
import Listing from '../models/Listing.js';
import User from '../models/User.js';

import { placeBid } from '../services/bidService.js';
import { buyNow } from '../services/purchaseService.js';
import { makeOffer } from '../services/offerService.js';
import { getViewerState } from '../services/viewerStatusService.js';

import {
    isOnWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    getUserWatchlist
} from '../services/watchlistService.js';

import requireAuth from '../middleware/requireAuth.js';

const router = express.Router();

// ==========================================
// Get all listings
// ==========================================

router.get('/', async (req, res, next) => {

    try {

        const listings = await Listing.find()
            .select('-reservePrice -__v')
            .sort({ listedAt: -1 })
            .lean();

        res.set('Cache-Control', 'no-store');

        res.status(200).json({
            listings
        });

    } catch (err) {

        next(err);
    }
});


// Get authenticated user when a session exists.
// Public listings remain accessible to guests.

const getOptionalUserId = async (req) => {

    const userId = req.session?.userId;

    if (!userId) {
        return null;
    }

    try {

        const user = await User.findById(userId)
            .select('_id')
            .lean();

        return user
            ? user._id.toString()
            : null;

    } catch (error) {

        if (
            error.name === 'CastError' &&
            error.path === '_id'
        ) {
            return null;
        }

        throw error;
    }
};


// ==========================================
// Check Listings API
// ==========================================

router.get('/ping', (req, res) => {

    res.json({
        ok: true,
        feature: 'listings'
    });
});


// ==========================================
// Get popular auctions
// ==========================================

router.get('/popular', async (req, res, next) => {

    try {

        const auctions = await getPopularAuctions();

        res.json({ auctions });

    } catch (err) {
        next(err);
    }
});


// ==========================================
// Get authenticated user's Watchlist
// ==========================================

router.get('/watchlist', requireAuth, async (req, res, next) => {

    try {

        if (!req.user?.id) {

            return res.status(401).json({
                message: 'Please log in to view your watchlist'
            });
        }

        const listings = await getUserWatchlist(
            req.user.id
        );

        res.set(
            'Cache-Control',
            'private, no-store'
        );

        res.status(200).json({
            listings
        });

    } catch (err) {

        if (err.statusCode) {

            return res.status(err.statusCode).json({
                message: err.message
            });
        }

        next(err);
    }
});


// ==========================================
// Get a single listing by ID
// ==========================================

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

        // Get authenticated user

        const userId = await getOptionalUserId(req);

        // Get current user's auction status

        const viewerState = await getViewerState(
            listing,
            userId
        );

        // Check whether listing is in user's Watchlist

        const isWatching = await isOnWatchlist(
            listing.id,
            userId
        );

        // Prevent caching personalised information

        res.set(
            'Cache-Control',
            'private, no-store'
        );

        // Return listing and personalised information

        res.status(200).json({
            ...listing.toObject(),
            ...viewerState,
            isWatching
        });

    } catch (err) {
        next(err);
    }
});


// ==========================================
// Get similar listings
// ==========================================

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


// ==========================================
// Place a bid on a listing
// ==========================================

router.post('/:id/bids', requireAuth, async (req, res, next) => {

    try {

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


// ==========================================
// Buy a listing
// ==========================================

router.post('/:id/buy', requireAuth, async (req, res, next) => {

    try {

        if (!req.user?.id) {

            return res.status(401).json({
                message: 'Please log in to buy this item'
            });
        }

        const result = await buyNow(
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

        if (err.code === 11000) {

            return res.status(409).json({
                message: 'This item has already been purchased'
            });
        }

        next(err);
    }
});


// ==========================================
// Make an offer
// ==========================================

router.post('/:id/offers', requireAuth, async (req, res, next) => {

    try {

        if (!req.user?.id) {

            return res.status(401).json({
                message: 'Please log in to make an offer'
            });
        }

        const result = await makeOffer(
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


// ==========================================
// Add listing to Watchlist
// ==========================================

router.put('/:id/watchlist', requireAuth, async (req, res, next) => {

    try {

        const result = await addToWatchlist(
            req.params.id,
            req.user.id
        );

        res.status(200).json(result);

    } catch (err) {

        if (err.statusCode) {

            return res.status(err.statusCode).json({
                message: err.message
            });
        }

        next(err);
    }
});


// ==========================================
// Remove listing from Watchlist
// ==========================================

router.delete('/:id/watchlist', requireAuth, async (req, res, next) => {

    try {

        const result = await removeFromWatchlist(
            req.params.id,
            req.user.id
        );

        res.status(200).json(result);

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
