
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomUUID, randomInt } from 'node:crypto';

import Listing from '../models/Listing.js';
import Watchlist from '../models/Watchlist.js';

import {
    isOnWatchlist,
    addToWatchlist,
    removeFromWatchlist
} from '../services/watchlistService.js';

const TEST_DB_URI =
    'mongodb://127.0.0.1:27018/trademe_bid_test?replicaSet=rs0';

test('Watchlist integration tests', async (t) => {

    const listingId = `watchlist-test-${randomUUID()}`;

    const userA = randomUUID();
    const userB = randomUUID();

    const initialCount = 12;

    await mongoose.connect(TEST_DB_URI);

    try {

        await Listing.init();
        await Watchlist.init();

        // Create an isolated test listing

        const template = await Listing.findOne({
            id: '3-seater-couch'
        })
            .select('+reservePrice')
            .lean();

        assert.ok(
            template,
            'Test database must contain 3-seater-couch'
        );

        const {
            _id,
            __v,
            createdAt,
            updatedAt,
            ...listingData
        } = template;

        await Listing.create({
            ...listingData,
            id: listingId,
            listingNumber: randomInt(8000000, 9999999),
            title: 'Watchlist Test Listing',
            watchingCount: initialCount,
            status: 'open',
            closesAt: new Date(
                Date.now() + 86400000
            )
        });

        // Test 1: Initial Watchlist status

        await t.test(
            'Listing is not initially in watchlist',
            async () => {

                const result = await isOnWatchlist(
                    listingId,
                    userA
                );

                assert.equal(result, false);
            }
        );

        // Test 2: Add listing

        await t.test(
            'User can add listing to watchlist',
            async () => {

                const result = await addToWatchlist(
                    listingId,
                    userA
                );

                assert.equal(result.isWatching, true);
                assert.equal(
                    result.watchingCount,
                    initialCount + 1
                );

                const entry = await Watchlist.findOne({
                    listingId,
                    userId: userA
                });

                assert.ok(entry);

                const listing = await Listing.findOne({
                    id: listingId
                });

                assert.equal(
                    listing.watchingCount,
                    initialCount + 1
                );
            }
        );

        // Test 3: Duplicate protection

        await t.test(
            'Duplicate addition does not increase count',
            async () => {

                const result = await addToWatchlist(
                    listingId,
                    userA
                );

                assert.equal(result.isWatching, true);

                assert.equal(
                    result.watchingCount,
                    initialCount + 1
                );

                const entries = await Watchlist.countDocuments({
                    listingId,
                    userId: userA
                });

                assert.equal(entries, 1);
            }
        );

        // Test 4: Watchlist belongs to individual users

        await t.test(
            'Watchlist status is specific to each user',
            async () => {

                assert.equal(
                    await isOnWatchlist(listingId, userA),
                    true
                );

                assert.equal(
                    await isOnWatchlist(listingId, userB),
                    false
                );
            }
        );

        // Test 5: Second user adds same listing

        await t.test(
            'Multiple users can watch the same listing',
            async () => {

                const result = await addToWatchlist(
                    listingId,
                    userB
                );

                assert.equal(result.isWatching, true);

                assert.equal(
                    result.watchingCount,
                    initialCount + 2
                );

                const entries = await Watchlist.countDocuments({
                    listingId
                });

                assert.equal(entries, 2);
            }
        );

        // Test 6: Remove listing

        await t.test(
            'User can remove listing from watchlist',
            async () => {

                const result = await removeFromWatchlist(
                    listingId,
                    userA
                );

                assert.equal(result.isWatching, false);

                assert.equal(
                    result.watchingCount,
                    initialCount + 1
                );

                assert.equal(
                    await isOnWatchlist(listingId, userA),
                    false
                );

                assert.equal(
                    await isOnWatchlist(listingId, userB),
                    true
                );
            }
        );

        // Test 7: Duplicate removal protection

        await t.test(
            'Repeated removal does not decrease count',
            async () => {

                const result = await removeFromWatchlist(
                    listingId,
                    userA
                );

                assert.equal(result.isWatching, false);

                assert.equal(
                    result.watchingCount,
                    initialCount + 1
                );
            }
        );

        // Test 8: Authentication required

        await t.test(
            'Unauthenticated users cannot update watchlist',
            async () => {

                assert.equal(
                    await isOnWatchlist(listingId, null),
                    false
                );

                await assert.rejects(
                    () => addToWatchlist(listingId, null),
                    {
                        statusCode: 401
                    }
                );

                await assert.rejects(
                    () => removeFromWatchlist(listingId, null),
                    {
                        statusCode: 401
                    }
                );
            }
        );

        // Test 9: Listing not found

        await t.test(
            'Nonexistent listing returns 404',
            async () => {

                const missingId = randomUUID();

                await assert.rejects(
                    () => addToWatchlist(missingId, userA),
                    {
                        statusCode: 404
                    }
                );

                await assert.rejects(
                    () => removeFromWatchlist(missingId, userA),
                    {
                        statusCode: 404
                    }
                );
            }
        );

        // Test 10: Concurrent duplicate requests

        await t.test(
            'Concurrent duplicate additions are safe',
            async () => {

                await Promise.all([
                    addToWatchlist(listingId, userA),
                    addToWatchlist(listingId, userA),
                    addToWatchlist(listingId, userA)
                ]);

                const entries = await Watchlist.countDocuments({
                    listingId,
                    userId: userA
                });

                assert.equal(entries, 1);

                const listing = await Listing.findOne({
                    id: listingId
                });

                assert.equal(
                    listing.watchingCount,
                    initialCount + 2
                );
            }
        );

        // Test 11: Concurrent removals

        await t.test(
            'Concurrent removals maintain correct count',
            async () => {

                await Promise.all([
                    removeFromWatchlist(listingId, userA),
                    removeFromWatchlist(listingId, userB),
                    removeFromWatchlist(listingId, userA)
                ]);

                const entries = await Watchlist.countDocuments({
                    listingId
                });

                assert.equal(entries, 0);

                const listing = await Listing.findOne({
                    id: listingId
                });

                assert.equal(
                    listing.watchingCount,
                    initialCount
                );
            }
        );

        // Test 12: Watching count cannot become negative

        await t.test(
            'Watching count cannot become negative',
            async () => {

                await addToWatchlist(listingId, userA);

                await Listing.updateOne(
                    { id: listingId },
                    { $set: { watchingCount: 0 } }
                );

                const result = await removeFromWatchlist(
                    listingId,
                    userA
                );

                assert.equal(result.watchingCount, 0);

                const listing = await Listing.findOne({
                    id: listingId
                });

                assert.equal(listing.watchingCount, 0);
            }
        );

    } finally {

        // Clean up only our temporary test data

        try {

            await Watchlist.deleteMany({
                listingId
            });

            await Listing.deleteOne({
                id: listingId
            });

        } finally {

            await mongoose.disconnect();
        }
    }
});
