
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    determineViewerStatus
} from '../services/viewerStatusService.js';

const listing = {
    id: '3-seater-couch',
    status: 'open',
    currentBid: 50,
    reserveMet: true,
    closesAt: new Date(Date.now() + 86400000)
};

const highestBid = {
    userId: 'user-1',
    amount: 50
};

test('Signed out user', () => {

    assert.equal(
        determineViewerStatus({
            listing
        }),
        'signed_out'
    );
});

test('Signed in user without bids', () => {

    assert.equal(
        determineViewerStatus({
            listing,
            userId: 'user-2'
        }),
        'signed_in'
    );
});

test('User is leading', () => {

    assert.equal(
        determineViewerStatus({
            listing,
            userId: 'user-1',
            highestBid
        }),
        'leading'
    );
});

test('User has been outbid', () => {

    assert.equal(
        determineViewerStatus({
            listing,
            userId: 'user-2',
            highestBid,
            userBid: {
                userId: 'user-2',
                amount: 45
            }
        }),
        'outbid'
    );
});

test('User won expired auction', () => {

    assert.equal(
        determineViewerStatus({
            listing: {
                ...listing,
                closesAt: new Date(Date.now() - 1000)
            },
            userId: 'user-1',
            highestBid
        }),
        'won'
    );
});

test('Reserve not met prevents winning', () => {

    assert.equal(
        determineViewerStatus({
            listing: {
                ...listing,
                status: 'closed',
                reserveMet: false
            },
            userId: 'user-1',
            highestBid
        }),
        'closed'
    );
});

test('User purchased item using Buy Now', () => {

    assert.equal(
        determineViewerStatus({
            listing: {
                ...listing,
                status: 'sold'
            },
            userId: 'user-1',
            purchase: {
                userId: 'user-1'
            }
        }),
        'won'
    );
});

test('Another user purchased item', () => {

    assert.equal(
        determineViewerStatus({
            listing: {
                ...listing,
                status: 'sold'
            },
            userId: 'user-2',
            purchase: {
                userId: 'user-1'
            }
        }),
        'closed'
    );
});

test('User has a pending offer', () => {

    assert.equal(
        determineViewerStatus({
            listing,
            userId: 'user-1',
            pendingOffer: {
                amount: 200,
                status: 'pending'
            }
        }),
        'offer_pending'
    );
});

test('Auction is closed', () => {

    assert.equal(
        determineViewerStatus({
            listing: {
                ...listing,
                status: 'closed'
            },
            userId: 'user-2'
        }),
        'closed'
    );
});
