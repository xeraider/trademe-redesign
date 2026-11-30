

import { readFileSync } from 'node:fs';

const popularAuctions = JSON.parse(
    readFileSync(
        new URL('./popularAuctions.json', import.meta.url),
        'utf8'
    )
);

const lounge = [
    'Home & living',
    'Lounge, dining & hall',
    'Lounge suites'
];

const dining = [
    'Home & living',
    'Lounge, dining & hall',
    'Dining furniture'
];

const books = ['Books', 'Fiction'];

const garden = [
    'Home & living',
    'Garden',
    'Plants'
];

const legacyCategories = {
    table: dining,
    sofa: lounge,
    books: books,
    plants: garden
};

const legacyNumbers = {
    table: 100001,
    sofa: 100002,
    books: 100003,
    plants: 100004
};

const existingListings = popularAuctions.map(item => ({
    id: item.id,
    listingNumber: legacyNumbers[item.id],
    title: item.title,
    description: `${item.title} in good condition.`,
    categoryPath: legacyCategories[item.id],
    photos: [item.image],

    currentBid: Number(item.bid.replace(/[^0-9.]/g, '')),
    buyNowPrice: null,

    location: {
        city: item.location,
        suburb: ''
    },

    pickupAllowed: item.delivery === 'Pickup only',

    shippingCost: item.delivery === 'Free shipping'
        ? 0
        : null,

    closingDays: Number(item.closing.match(/\d+/)?.[0] || 3),
    isPopular: true
}));

const additionalListings = [
    {
        id: '3-seater-couch',
        listingNumber: 4893021,
        title: '3 Seater Couch',
        description: '3-seater couch, 200 x 90 cm, in good condition and very comfortable.',
        categoryPath: lounge,

        photos: [
            '/assets/couch-main.png',
            '/assets/couch-side.png',
            '/assets/item-sofa.png'
        ],

        currentBid: 45,
        bidCount: 3,
        reservePrice: 40,
        buyNowPrice: 250,
        acceptsOffers: true,

        condition: 'Used - good',
        colour: 'Grey',
        dimensions: '200 x 90 cm',
        size: '3 seater',
        material: 'Fabric',

        location: {
            suburb: 'Kelburn',
            city: 'Wellington'
        },

        pickupAllowed: true,
        shippingCost: 25,

        seller: {
            name: 'kelburn_home',
            rating: 99.2,
            ratingsCount: 214,
            verified: true,
            memberSince: new Date('2016-01-01')
        },

        watchingCount: 12,
        listedAt: new Date(Date.now() - 2 * 86400000),
        closesAt: new Date(Date.now() + 28 * 3600000),

        status: 'open'
    },
    {
        id: 'beige-sofa',
        listingNumber: 100006,
        title: 'Beige 2-seater sofa',
        categoryPath: lounge,

        photos: [
            '/assets/beige-sofa.png'
        ],

        currentBid: 60,
        buyNowPrice: 220,
        colour: 'Beige',
        condition: 'Used - good',

        location: {
            suburb: '',
            city: 'Wellington'
        },

        pickupAllowed: true,
        shippingCost: null,
        closingDays: 2
    },
    {
        id: 'healing-sofa',
        listingNumber: 100007,
        title: 'Healing Sofa',
        categoryPath: lounge,
        currentBid: 60,
        buyNowPrice: 180
    },
    {
        id: 'corner-sofa',
        listingNumber: 100008,
        title: 'Corner Sofa',
        categoryPath: lounge,
        currentBid: 120,
        buyNowPrice: 350
    },
    {
        id: 'leather-sofa',
        listingNumber: 100009,
        title: 'Leather Sofa',
        categoryPath: lounge,
        currentBid: 100,
        buyNowPrice: 300,
        material: 'Leather'
    },
    {
        id: 'coffee-table',
        listingNumber: 100010,
        title: 'Wooden Coffee Table',
        categoryPath: dining,
        currentBid: 35,
        buyNowPrice: 90,
        material: 'Wood'
    },
    {
        id: 'dining-chairs',
        listingNumber: 100011,
        title: 'Set of 4 Dining Chairs',
        categoryPath: dining,
        currentBid: 65,
        buyNowPrice: 150
    },
    {
        id: 'armchair',
        listingNumber: 100012,
        title: 'Modern Armchair',
        categoryPath: lounge,
        currentBid: 40,
        buyNowPrice: 120
    }
];

const day = 24 * 60 * 60 * 1000;
const now = Date.now();

const listings = [
    ...existingListings,
    ...additionalListings
].map(item => {
    const reservePrice =
        item.reservePrice ?? item.currentBid + 10;

    return {
        description: `${item.title} in good condition.`,
        photos: [],
        bidCount: 3,
        acceptsOffers: item.buyNowPrice != null,

        condition: 'Used - good',
        colour: 'Not specified',
        size: 'Not specified',
        dimensions: 'Not specified',
        material: 'Not specified',

        location: {
            suburb: 'Central Auckland',
            city: 'Auckland'
        },

        pickupAllowed: true,
        shippingCost: 25,

        seller: {
            name: 'demo_seller',
            rating: 98,
            ratingsCount: 120,
            verified: true,
            memberSince: new Date('2018-01-01')
        },

        watchingCount: 12,
        listedAt: new Date(now - 2 * day),

        closesAt: new Date(
            now + (item.closingDays || 3) * day
        ),

        status: 'open',
        isPopular: false,

        ...item,

        reservePrice: reservePrice,
        reserveMet: item.currentBid >= reservePrice
    };
});

export default listings;
