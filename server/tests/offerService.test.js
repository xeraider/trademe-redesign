
import test from 'node:test';
import assert from 'node:assert/strict';

import { validateOffer } from '../services/offerService.js';

const listing = {
    id: '3-seater-couch',
    status: 'open',
    currentBid: 45,
    buyNowPrice: 250,
    acceptsOffers: true,
    closesAt: new Date(Date.now() + 86400000)
};

test('Accept valid offer', () => {

    const result = validateOffer(listing, {
        amount: 200,
        message: 'Would you accept $200?'
    });

    assert.equal(result.amount, 200);

    assert.equal(
        result.message,
        'Would you accept $200?'
    );
});

test('Accept offer without message', () => {

    const result = validateOffer(listing, {
        amount: 150
    });

    assert.equal(result.amount, 150);
    assert.equal(result.message, '');
});

test('Reject negative offer', () => {

    assert.throws(() => {
        validateOffer(listing, {
            amount: -50
        });
    }, /greater than/);
});

test('Reject zero offer', () => {

    assert.throws(() => {
        validateOffer(listing, {
            amount: 0
        });
    }, /greater than/);
});

test('Reject offer equal to Buy Now price', () => {

    assert.throws(() => {
        validateOffer(listing, {
            amount: 250
        });
    }, /less than the Buy Now price/);
});

test('Reject offer above Buy Now price', () => {

    assert.throws(() => {
        validateOffer(listing, {
            amount: 300
        });
    }, /less than the Buy Now price/);
});

test('Reject sold listing', () => {

    assert.throws(() => {
        validateOffer(
            { ...listing, status: 'sold' },
            { amount: 200 }
        );
    }, /no longer available/);
});

test('Reject expired listing', () => {

    assert.throws(() => {
        validateOffer(
            {
                ...listing,
                closesAt: new Date(Date.now() - 1000)
            },
            { amount: 200 }
        );
    }, /no longer available/);
});

test('Reject listing that does not accept offers', () => {

    assert.throws(() => {
        validateOffer(
            { ...listing, acceptsOffers: false },
            { amount: 200 }
        );
    }, /does not accept offers/);
});

test('Reject more than two decimal places', () => {

    assert.throws(() => {
        validateOffer(listing, {
            amount: 150.555
        });
    }, /two decimal places/);
});

test('Reject message exceeding 500 characters', () => {

    assert.throws(() => {
        validateOffer(listing, {
            amount: 200,
            message: 'a'.repeat(501)
        });
    }, /500 characters/);
});

test('Reject invalid message type', () => {

    assert.throws(() => {
        validateOffer(listing, {
            amount: 200,
            message: 12345
        });
    }, /Invalid message/);
});

test('Accept offer without Buy Now price', () => {
    const result = validateOffer(
        { ...listing, buyNowPrice: null },
        { amount: 180 }
    );

    assert.equal(result.amount, 180);
});

test('Reject zero offer without Buy Now price', () => {
    assert.throws(() => {
        validateOffer(
            { ...listing, buyNowPrice: null },
            { amount: 0 }
        );
    }, /greater than/);
});

test('Reject disabled offers without Buy Now price', () => {
    assert.throws(() => {
        validateOffer(
            {
                ...listing,
                buyNowPrice: null,
                acceptsOffers: false
            },
            { amount: 180 }
        );
    }, /does not accept offers/);
});