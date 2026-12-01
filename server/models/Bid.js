
import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema({

    listingId: {
        type: String,
        required: true
    },

    userId: {
        type: String,
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0.01
    },

    delivery: {
        type: String,
        enum: ['pickup', 'shipping'],
        required: true
    },

    shippingCost: {
        type: Number,
        default: 0,
        min: 0
    },

    total: {
        type: Number,
        required: true,
        min: 0.01
    }

}, {
    timestamps: true
});

bidSchema.index({
    listingId: 1,
    createdAt: -1
});

const Bid = mongoose.model('Bid', bidSchema);

export default Bid;
