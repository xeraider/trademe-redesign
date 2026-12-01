
import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema({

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

    message: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    },

    status: {
        type: String,
        enum: [
            'pending',
            'accepted',
            'declined',
            'expired'
        ],
        default: 'pending'
    }

}, {
    timestamps: true
});

offerSchema.index({
    listingId: 1,
    userId: 1,
    createdAt: -1
});

const Offer = mongoose.model('Offer', offerSchema);

export default Offer;
