
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

import Listing from '../models/Listing.js';
import Bid from '../models/Bid.js';
import { placeBid } from '../services/bidService.js';

test('Save a bid and update listing in MongoDB', async () => {

    await mongoose.connect(
        'mongodb://localhost:27018/trademe_bid_test?replicaSet=rs0'
    );

    try {
        await Bid.init();

        const listingId = '3-seater-couch';

        // Get current listing

        const before = await Listing.findOne({
            id: listingId
        });

        assert.ok(before, 'Listing not found');

        const amount = Math.round(
            (before.currentBid + 1) * 100
        ) / 100;

        const bidsBefore = await Bid.countDocuments({
            listingId
        });

        // Place a test bid

        const result = await placeBid(
            listingId,
            'integration-test-user',
            {
                amount,
                delivery: 'pickup'
            }
        );

        // Check updated listing

        const after = await Listing.findOne({
            id: listingId
        });

        assert.equal(after.currentBid, amount);
        assert.equal(after.bidCount, before.bidCount + 1);

        // Check saved bid

        const savedBid = await Bid.findById(
            result.bid._id
        );

        assert.ok(savedBid);
        assert.equal(savedBid.amount, amount);
        assert.equal(savedBid.total, amount);
        assert.equal(savedBid.listingId, listingId);

        assert.equal(
            await Bid.countDocuments({ listingId }),
            bidsBefore + 1
        );

        assert.equal(result.viewerStatus, 'leading');

        // Display results

        console.log('Previous bid:', before.currentBid);
        console.log('New bid:', after.currentBid);
        console.log('Previous bid count:', before.bidCount);
        console.log('New bid count:', after.bidCount);
        console.log('Viewer status:', result.viewerStatus);

        // Reject the same bid again

        await assert.rejects(
            () => placeBid(
                listingId,
                'integration-test-user-2',
                {
                    amount,
                    delivery: 'pickup'
                }
            ),
            /Your bid is too low/
        );

        assert.equal(
            await Bid.countDocuments({ listingId }),
            bidsBefore + 1
        );

        console.log('Duplicate bid amount rejected');

    } finally {
        await mongoose.disconnect();
    }
});
