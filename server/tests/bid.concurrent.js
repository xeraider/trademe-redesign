
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

import Listing from '../models/Listing.js';
import Bid from '../models/Bid.js';
import { placeBid } from '../services/bidService.js';

test('Only one concurrent bid should succeed', async () => {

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

        // Two users place the same bid simultaneously

        const results = await Promise.allSettled([

            placeBid(
                listingId,
                'concurrent-user-1',
                {
                    amount,
                    delivery: 'pickup'
                }
            ),

            placeBid(
                listingId,
                'concurrent-user-2',
                {
                    amount,
                    delivery: 'pickup'
                }
            )

        ]);

        // Separate successful and rejected bids

        const successful = results.filter(
            result => result.status === 'fulfilled'
        );

        const rejected = results.filter(
            result => result.status === 'rejected'
        );

        // Only one bid should succeed

        assert.equal(successful.length, 1);
        assert.equal(rejected.length, 1);

        assert.equal(
            rejected[0].reason.statusCode,
            409
        );

        // Check updated listing

        const after = await Listing.findOne({
            id: listingId
        });

        assert.equal(after.currentBid, amount);

        assert.equal(
            after.bidCount,
            before.bidCount + 1
        );

        // Check that only one bid was saved

        const bidsAfter = await Bid.countDocuments({
            listingId
        });

        assert.equal(bidsAfter, bidsBefore + 1);

        console.log('Previous bid:', before.currentBid);
        console.log('New bid:', after.currentBid);
        console.log('Successful bids:', successful.length);
        console.log('Rejected bids:', rejected.length);

        console.log(
            'Winning user:',
            successful[0].value.bid.userId
        );

        console.log(
            'Rejected reason:',
            rejected[0].reason.message
        );

    } finally {
        await mongoose.disconnect();
    }
});
