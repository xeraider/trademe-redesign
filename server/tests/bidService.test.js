
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBid } from '../services/bidService.js';

const listing = {
    id: '3-seater-couch',
    currentBid: 45,
    status: 'open',
    closesAt: new Date(Date.now() + 86400000),
    pickupAllowed: true,
    shippingCost: 25
};

test('Accept valid bid with pickup', () => {
    const result = validateBid(listing, {
        amount: 46,
        delivery: 'pickup'
    });

    assert.equal(result.amount, 46);
    assert.equal(result.shippingCost, 0);
    assert.equal(result.total, 46);
});

test('Accept valid bid with shipping', () => {
    const result = validateBid(listing, {
        amount: 46,
        delivery: 'shipping'
    });

    assert.equal(result.shippingCost, 25);
    assert.equal(result.total, 71);
});

test('Reject bid below minimum amount', () => {
    assert.throws(() => {
        validateBid(listing, {
            amount: 44,
            delivery: 'pickup'
        });
    }, /Your bid is too low/);
});

test('Reject closed auction', () => {
    assert.throws(() => {
        validateBid(
            { ...listing, status: 'closed' },
            {
                amount: 46,
                delivery: 'pickup'
            }
        );
    }, /This auction has closed/);
});

test('Reject unavailable shipping', () => {
    assert.throws(() => {
        validateBid(
            { ...listing, shippingCost: null },
            {
                amount: 46,
                delivery: 'shipping'
            }
        );
    }, /Shipping is unavailable/);
});

test('Reject invalid bid amount', () => {
    assert.throws(() => {
        validateBid(listing, {
            amount: -10,
            delivery: 'pickup'
        });
    }, /Invalid bid amount/);
});

test('Reject outdated bid after price increase', () => {
    assert.throws(() => {
        validateBid(
            { ...listing, currentBid: 50 },
            {
                amount: 46,
                delivery: 'pickup'
            }
        );
    }, /Your bid is too low/);
});

test('Reject expired auction', () => {
    assert.throws(() => {
        validateBid(
            {
                ...listing,
                closesAt: new Date(Date.now() - 1000)
            },
            {
                amount: 46,
                delivery: 'pickup'
            }
        );
    }, /This auction has closed/);
});
