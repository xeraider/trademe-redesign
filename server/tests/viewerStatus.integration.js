
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

import Listing from '../models/Listing.js';
import Bid from '../models/Bid.js';
import Purchase from '../models/Purchase.js';
import Offer from '../models/Offer.js';

import { placeBid } from '../services/bidService.js';
import { buyNow } from '../services/purchaseService.js';
import { makeOffer } from '../services/offerService.js';
import { getViewerState } from '../services/viewerStatusService.js';

test('Viewer Status integration tests', async (t) => {

    await mongoose.connect(
        'mongodb://localhost:27018/trademe_bid_test?replicaSet=rs0'
    );

    const testIds = [];

    try {

        await Listing.init();
        await Bid.init();
        await Purchase.init();
        await Offer.init();

        // Find original listing

        const original = await Listing.findOne({
            id: '3-seater-couch'
        }).lean();

        assert.ok(
            original,
            'Original listing not found'
        );

        // Create temporary test listings

        const createTestListing = async (overrides = {}) => {

            const {
                _id,
                __v,
                createdAt,
                updatedAt,
                ...listingData
            } = original;

            const id = `viewer-test-${randomUUID()}`;

            testIds.push(id);

            return Listing.create({
                ...listingData,
                id,
                listingNumber:
                    Date.now() * 10 + testIds.length,

                status: 'open',
                currentBid: 45,
                bidCount: 0,

                reservePrice: 40,
                reserveMet: true,

                buyNowPrice: 250,
                acceptsOffers: true,

                pickupAllowed: true,
                shippingCost: 25,

                closesAt: new Date(
                    Date.now() + 86400000
                ),

                ...overrides
            });
        };

        // Get latest viewer status

        const getStatus = async (listingId, userId) => {

            const listing = await Listing.findOne({
                id: listingId
            });

            return getViewerState(
                listing,
                userId
            );
        };

        // Test 1: Signed out and signed in

        await t.test('Authentication states', async () => {

            const listing = await createTestListing();

            const signedOut = await getStatus(
                listing.id,
                null
            );

            assert.equal(
                signedOut.viewerStatus,
                'signed_out'
            );

            const signedIn = await getStatus(
                listing.id,
                'user-1'
            );

            assert.equal(
                signedIn.viewerStatus,
                'signed_in'
            );

            console.log('Authentication states passed');
        });

        // Test 2: Leading, Outbid and Won

        await t.test('Auction bidding states', async () => {

            const listing = await createTestListing();

            // User 1 places a bid

            await placeBid(
                listing.id,
                'user-1',
                {
                    amount: 46,
                    delivery: 'pickup'
                }
            );

            let user1 = await getStatus(
                listing.id,
                'user-1'
            );

            assert.equal(
                user1.viewerStatus,
                'leading'
            );

            console.log('User 1: leading');

            // User 2 places a higher bid

            await placeBid(
                listing.id,
                'user-2',
                {
                    amount: 47,
                    delivery: 'pickup'
                }
            );

            user1 = await getStatus(
                listing.id,
                'user-1'
            );

            let user2 = await getStatus(
                listing.id,
                'user-2'
            );

            assert.equal(
                user1.viewerStatus,
                'outbid'
            );

            assert.equal(
                user2.viewerStatus,
                'leading'
            );

            console.log('User 1: outbid');
            console.log('User 2: leading');

            // Simulate auction expiration

            await Listing.updateOne(
                { id: listing.id },
                {
                    $set: {
                        closesAt: new Date(
                            Date.now() - 1000
                        )
                    }
                }
            );

            user1 = await getStatus(
                listing.id,
                'user-1'
            );

            user2 = await getStatus(
                listing.id,
                'user-2'
            );

            assert.equal(
                user1.viewerStatus,
                'closed'
            );

            assert.equal(
                user2.viewerStatus,
                'won'
            );

            console.log('User 1: closed');
            console.log('User 2: won');
        });

        // Test 3: Reserve not met

        await t.test('Reserve not met', async () => {

            const listing = await createTestListing({
                reservePrice: 100,
                reserveMet: false
            });

            await placeBid(
                listing.id,
                'user-1',
                {
                    amount: 46,
                    delivery: 'pickup'
                }
            );

            await Listing.updateOne(
                { id: listing.id },
                {
                    $set: {
                        closesAt: new Date(
                            Date.now() - 1000
                        )
                    }
                }
            );

            const result = await getStatus(
                listing.id,
                'user-1'
            );

            assert.equal(
                result.viewerStatus,
                'closed'
            );

            console.log(
                'Reserve not met: no winner'
            );
        });

        // Test 4: Buy Now winner

        await t.test('Buy Now winner', async () => {

            const listing = await createTestListing();

            await buyNow(
                listing.id,
                'user-1',
                {
                    delivery: 'pickup'
                }
            );

            const buyer = await getStatus(
                listing.id,
                'user-1'
            );

            const otherUser = await getStatus(
                listing.id,
                'user-2'
            );

            assert.equal(
                buyer.viewerStatus,
                'won'
            );

            assert.equal(
                otherUser.viewerStatus,
                'closed'
            );

            console.log('Buyer: won');
            console.log('Other user: closed');
        });

        // Test 5: Persistent pending offer

        await t.test('Persistent pending offer', async () => {

            const listing = await createTestListing();

            await makeOffer(
                listing.id,
                'user-1',
                {
                    amount: 200,
                    message: 'Would you accept $200?'
                }
            );

            const result = await getStatus(
                listing.id,
                'user-1'
            );

            assert.equal(
                result.viewerStatus,
                'offer_pending'
            );

            assert.equal(
                result.pendingOffer.amount,
                200
            );

            assert.equal(
                result.pendingOffer.status,
                'pending'
            );

            console.log('Pending offer restored from MongoDB');

            // Other users cannot see this offer

            const otherUser = await getStatus(
                listing.id,
                'user-2'
            );

            assert.equal(
                otherUser.viewerStatus,
                'signed_in'
            );

            assert.equal(
                otherUser.pendingOffer,
                null
            );

            const signedOut = await getStatus(
                listing.id,
                null
            );

            assert.equal(
                signedOut.pendingOffer,
                null
            );

            console.log('Offer privacy verified');

            // Pending offer is hidden after auction closes

            await Listing.updateOne(
                { id: listing.id },
                {
                    $set: {
                        closesAt: new Date(
                            Date.now() - 1000
                        )
                    }
                }
            );

            const closedResult = await getStatus(
                listing.id,
                'user-1'
            );

            assert.equal(
                closedResult.viewerStatus,
                'closed'
            );

            assert.equal(
                closedResult.pendingOffer,
                null
            );
        });

    } finally {

        // Remove only temporary test data

        try {

            await Bid.deleteMany({
                listingId: { $in: testIds }
            });

            await Purchase.deleteMany({
                listingId: { $in: testIds }
            });

            await Offer.deleteMany({
                listingId: { $in: testIds }
            });

            await Listing.deleteMany({
                id: { $in: testIds }
            });

            console.log(
                'Temporary test data removed'
            );

        } finally {
            await mongoose.disconnect();
        }
    }
});
