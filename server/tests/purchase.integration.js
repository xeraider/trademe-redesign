
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

import Listing from '../models/Listing.js';
import Purchase from '../models/Purchase.js';
import { buyNow } from '../services/purchaseService.js';

test('Buy Now integration tests', async (t) => {

    await mongoose.connect(
        'mongodb://localhost:27018/trademe_bid_test?replicaSet=rs0'
    );

    const testIds = [];

    try {

        await Listing.init();
        await Purchase.init();

        // Get original listing

        const original = await Listing.findOne({
            id: '3-seater-couch'
        }).lean();

        assert.ok(original, 'Original listing not found');

        // Create temporary test listings

        const createTestListing = async () => {

            const {
                _id,
                __v,
                createdAt,
                updatedAt,
                ...listingData
            } = original;

            const id = `purchase-test-${randomUUID()}`;

            testIds.push(id);

            return Listing.create({
                ...listingData,
                id,
                listingNumber: Date.now() * 10 + testIds.length,
                status: 'open',
                buyNowPrice: 250,
                pickupAllowed: true,
                shippingCost: 25,
                closesAt: new Date(Date.now() + 86400000)
            });
        };

        // Test 1: Successful purchase

        await t.test('Successful purchase', async () => {

            const listing = await createTestListing();

            const result = await buyNow(
                listing.id,
                'test-buyer-1',
                { delivery: 'shipping' }
            );

            assert.equal(result.purchase.amount, 250);
            assert.equal(result.purchase.shippingCost, 25);
            assert.equal(result.purchase.total, 275);
            assert.equal(result.listing.status, 'sold');

            const updated = await Listing.findOne({
                id: listing.id
            });

            assert.equal(updated.status, 'sold');

            const savedPurchase = await Purchase.findOne({
                listingId: listing.id
            });

            assert.ok(savedPurchase);

            console.log('Purchase saved successfully');
            console.log('Listing status:', updated.status);
            console.log('Total:', savedPurchase.total);

            // Reject another purchase of the same listing

            await assert.rejects(
                () => buyNow(
                    listing.id,
                    'test-buyer-2',
                    { delivery: 'pickup' }
                ),
                /This listing is no longer available/
            );

            console.log('Second purchase rejected');
        });

        // Test 2: Payment failure

        await t.test('Simulated payment failure', async () => {

            const listing = await createTestListing();

            await assert.rejects(
                () => buyNow(
                    listing.id,
                    'test-buyer-1',
                    { delivery: 'pickup' },
                    { simulatePaymentFailure: true }
                ),
                (error) => error.statusCode === 402
            );

            const updated = await Listing.findOne({
                id: listing.id
            });

            assert.equal(updated.status, 'open');

            const purchases = await Purchase.countDocuments({
                listingId: listing.id
            });

            assert.equal(purchases, 0);

            console.log('Payment failed correctly');
            console.log('Listing remains open');
            console.log('No purchase was saved');
        });

        // Test 3: Concurrent purchases

        await t.test('Concurrent purchases', async () => {

            const listing = await createTestListing();

            const results = await Promise.allSettled([

                buyNow(
                    listing.id,
                    'test-buyer-1',
                    { delivery: 'pickup' }
                ),

                buyNow(
                    listing.id,
                    'test-buyer-2',
                    { delivery: 'pickup' }
                )
            ]);

            const successful = results.filter(
                result => result.status === 'fulfilled'
            );

            const rejected = results.filter(
                result => result.status === 'rejected'
            );

            assert.equal(successful.length, 1);
            assert.equal(rejected.length, 1);

            assert.equal(
                rejected[0].reason.statusCode,
                409
            );

            const purchases = await Purchase.countDocuments({
                listingId: listing.id
            });

            assert.equal(purchases, 1);

            const updated = await Listing.findOne({
                id: listing.id
            });

            assert.equal(updated.status, 'sold');

            console.log('Successful purchases:', successful.length);
            console.log('Rejected purchases:', rejected.length);
            console.log('Saved purchases:', purchases);
        });

    } finally {

        // Remove only temporary test documents

        try {
            await Purchase.deleteMany({
                listingId: { $in: testIds }
            });

            await Listing.deleteMany({
                id: { $in: testIds }
            });

            console.log('Temporary test data removed');

        } finally {
            await mongoose.disconnect();
        }
    }
});
