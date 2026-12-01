
import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema({

    userId: {
        type: String,
        required: true
    },

    listingId: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

// Prevent duplicate watchlist entries

watchlistSchema.index(
    {
        userId: 1,
        listingId: 1
    },
    {
        unique: true
    }
);

const Watchlist = mongoose.model(
    'Watchlist',
    watchlistSchema
);

export default Watchlist;
