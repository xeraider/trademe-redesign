
import mongoose from 'mongoose';

const purchaseSchema = new mongoose.Schema({

    listingId: {
        type: String,
        required: true,
        unique: true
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
    },

    paymentStatus: {
        type: String,
        enum: ['simulated'],
        default: 'simulated'
    }

}, {
    timestamps: true
});

const Purchase = mongoose.model(
    'Purchase',
    purchaseSchema
);

export default Purchase;
