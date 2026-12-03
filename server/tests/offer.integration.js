
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

import Listing from '../models/Listing.js';
import Offer from '../models/Offer.js';
import { makeOffer } from '../services/offerService.js';

test('Make an Offer integration test', async () => {

    await mongoose.connect(
        'mongodb://localhost:27018/trademe_bid_test?replicaSet=rs0'
    );

    const testId = `offer-test-${randomUUID()}`;

    try {

        await Listing.init();
        await Offer.init();

        // Find original listing

        const original = await Listing.findOne({
            id: '3-seater-couch'
        }).lean();

        assert.ok(original, 'Original listing not found');

        const {
            _id,
            __v,
            createdAt,
            updatedAt,
            ...listingData
        } = original;

        // Create temporary listing

        const listing = await Listing.create({
            ...listingData,
            id: testId,
            listingNumber: Date.now() * 10,
            status: 'open',
            acceptsOffers: true,
            currentBid: 45,
            buyNowPrice: 250,
            closesAt: new Date(Date.now() + 86400000)
        });

        // Submit offer

        const result = await makeOffer(
            listing.id,
            'test-buyer-1',
            {
                amount: 200,
                message: 'Would you accept $200?'
            }
        );

        // Check returned result

        assert.equal(result.offer.amount, 200);
        assert.equal(result.offer.status, 'pending');
        assert.equal(result.viewerStatus, 'offer_pending');

        // Check saved offer

        const savedOffer = await Offer.findOne({
            listingId: testId
        });

        assert.ok(savedOffer);
        assert.equal(savedOffer.amount, 200);
        assert.equal(savedOffer.status, 'pending');
        assert.equal(savedOffer.userId, 'test-buyer-1');
        assert.equal(
            savedOffer.message,
            'Would you accept $200?'
        );

        // Check that listing has not changed

        const updatedListing = await Listing.findOne({
            id: testId
        });

        assert.equal(updatedListing.status, 'open');
        assert.equal(updatedListing.currentBid, 45);
        assert.equal(updatedListing.buyNowPrice, 250);
        assert.equal(updatedListing.bidCount, listing.bidCount);

        console.log('Offer saved successfully');
        console.log('Offer amount:', savedOffer.amount);
        console.log('Offer status:', savedOffer.status);
        console.log('Listing status:', updatedListing.status);

        // Reject invalid offer

        await assert.rejects(
            () => makeOffer(
                testId,
                'test-buyer-2',
                { amount: 300 }
            ),
            /less than the Buy Now price/
        );

        // Reject unauthenticated user

        await assert.rejects(
            () => makeOffer(
                testId,
                null,
                { amount: 150 }
            ),
            error => error.statusCode === 401
        );

        const count = await Offer.countDocuments({
            listingId: testId
        });

        assert.equal(count, 1);

                // Test offer without Buy Now price

        await Listing.updateOne(
            { id: testId },
            { $set: { buyNowPrice: null } }
        );

        const offerWithoutBuyNow = await makeOffer(
            testId,
            'test-buyer-3',
            {
                amount: 180,
                message: 'Offer without Buy Now'
            }
        );

        assert.equal(offerWithoutBuyNow.offer.amount, 180);
        assert.equal(offerWithoutBuyNow.offer.status, 'pending');
        assert.equal(offerWithoutBuyNow.viewerStatus, 'offer_pending');

        const savedOfferWithoutBuyNow = await Offer.findOne({
            listingId: testId,
            userId: 'test-buyer-3'
        });

        assert.ok(savedOfferWithoutBuyNow);
        assert.equal(savedOfferWithoutBuyNow.amount, 180);

        const finalListing = await Listing.findOne({
            id: testId
        });

        assert.equal(finalListing.buyNowPrice, null);
        assert.equal(finalListing.status, 'open');
        assert.equal(finalListing.currentBid, 45);
        assert.equal(finalListing.bidCount, listing.bidCount);

        assert.equal(
            await Offer.countDocuments({ listingId: testId }),
            2
        );

        console.log('Offer without Buy Now saved successfully');

        console.log('Invalid offer rejected');
        console.log('Unauthenticated user rejected');

    } finally {

        try {
            await Offer.deleteMany({
                listingId: testId
            });

            await Listing.deleteOne({
                id: testId
            });

            console.log('Temporary test data removed');

        } finally {
            await mongoose.disconnect();
        }
    }
});
