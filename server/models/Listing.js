
import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    listingNumber: {
        type: Number,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    categoryPath: {
        type: [String],
        required: true
    },
    photos: [String],

    currentBid: {
        type: Number,
        default: 0,
        min: 0
    },
    bidCount: {
        type: Number,
        default: 0,
        min: 0
    },
    reservePrice: {
        type: Number,
        default: 0,
        min: 0
    },
    reserveMet: {
        type: Boolean,
        default: false
    },
    buyNowPrice: {
        type: Number,
        default: null,
        min: 0
    },
    acceptsOffers: {
        type: Boolean,
        default: false
    },

    condition: {
        type: String,
        enum: ['New', 'Used - good', 'Used - excellent'],
        default: 'Used - good'
    },
    colour: String,
    size: String,
    dimensions: String,
    material: String,

    location: {
        suburb: String,
        city: String
    },

    pickupAllowed: {
        type: Boolean,
        default: true
    },
    shippingCost: {
        type: Number,
        default: null,
        min: 0
    },

    seller: {
        name: String,
        rating: {
            type: Number,
            min: 0,
            max: 100
        },
        ratingsCount: Number,
        verified: Boolean,
        memberSince: Date
    },

    watchingCount: {
        type: Number,
        default: 0,
        min: 0
    },
    listedAt: {
        type: Date,
        default: Date.now
    },
    closesAt: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['open', 'closed', 'sold'],
        default: 'open'
    },
    isPopular: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    id: false
});

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;
