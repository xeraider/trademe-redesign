
import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePurchase } from '../services/purchaseService.js';

const listing = {
    id: '3-seater-couch',
    status: 'open',
    buyNowPrice: 250,
    closesAt: new Date(Date.now() + 86400000),
    pickupAllowed: true,
    shippingCost: 25
};

test('Accept purchase with pickup', () => {

    const result = validatePurchase(listing, {
        delivery: 'pickup'
    });

    assert.equal(result.amount, 250);
    assert.equal(result.shippingCost, 0);
    assert.equal(result.total, 250);
});

test('Accept purchase with shipping', () => {

    const result = validatePurchase(listing, {
        delivery: 'shipping'
    });

    assert.equal(result.amount, 250);
    assert.equal(result.shippingCost, 25);
    assert.equal(result.total, 275);
});

test('Reject sold listing', () => {

    assert.throws(() => {
        validatePurchase(
            { ...listing, status: 'sold' },
            { delivery: 'pickup' }
        );
    }, /This listing is no longer available/);
});

test('Reject closed auction', () => {

    assert.throws(() => {
        validatePurchase(
            { ...listing, status: 'closed' },
            { delivery: 'pickup' }
        );
    }, /This listing is no longer available/);
});

test('Reject expired auction', () => {

    assert.throws(() => {
        validatePurchase(
            {
                ...listing,
                closesAt: new Date(Date.now() - 1000)
            },
            { delivery: 'pickup' }
        );
    }, /This listing is no longer available/);
});

test('Reject unavailable Buy Now', () => {

    assert.throws(() => {
        validatePurchase(
            { ...listing, buyNowPrice: null },
            { delivery: 'pickup' }
        );
    }, /Buy Now is unavailable/);
});

test('Reject unavailable shipping', () => {

    assert.throws(() => {
        validatePurchase(
            { ...listing, shippingCost: null },
            { delivery: 'shipping' }
        );
    }, /Shipping is unavailable/);
});

test('Reject invalid delivery method', () => {

    assert.throws(() => {
        validatePurchase(listing, {
            delivery: 'unknown'
        });
    }, /Invalid delivery option/);
});
