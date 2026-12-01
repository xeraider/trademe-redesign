
// Owner: Sanzhar (Listings)
// Routes here are mounted at /api/listings in server/index.js.

import express from 'express';
import { getPopularAuctions } from '../services/auctionService.js';
import Listing from '../models/Listing.js';
import { placeBid } from '../services/bidService.js';
import { buyNow } from '../services/purchaseService.js';
import { makeOffer } from '../services/offerService.js';
import { getViewerState } from '../services/viewerStatusService.js';

const router = express.Router();

// Check Listings API

router.get('/ping', (req, res) => {
    res.json({
        ok: true,
        feature: 'listings'
    });
});

// Get popular auctions

router.get('/popular', async (req, res, next) => {
    try {

        const auctions = await getPopularAuctions();

        res.json({ auctions });

    } catch (err) {
        next(err);
    }
});

// Get a single listing by ID and viewer status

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

        // Get current user's auction status

        const viewerState = await getViewerState(
            listing,
            req.user?.id
        );

        // Prevent caching personalised information

        res.set(
            'Cache-Control',
            'private, no-store'
        );

        // Return listing and viewer information

        res.status(200).json({
            ...listing.toObject(),
            ...viewerState
        });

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

// Buy a listing

router.post('/:id/buy', async (req, res, next) => {
    try {

        // Require authenticated user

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

// Make an offer

router.post('/:id/offers', async (req, res, next) => {
    try {

        // Require authenticated user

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

export default router;
