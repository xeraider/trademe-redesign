
import Listing from '../models/Listing.js';
import Watchlist from '../models/Watchlist.js';

// Create Watchlist error

function createWatchlistError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;

    return error;
}

// Check whether a listing is in the user's watchlist

export async function isOnWatchlist(listingId, userId) {

    if (!userId) {
        return false;
    }

    const entry = await Watchlist.exists({
        listingId,
        userId: String(userId)
    });

    return Boolean(entry);
}

// Add or remove listing from Watchlist

async function updateWatchlist(
    listingId,
    userId,
    shouldWatch
) {

    if (!userId) {
        throw createWatchlistError(
            'Please log in to use your watchlist',
            401
        );
    }

    const filter = {
        listingId,
        userId: String(userId)
    };

    await Watchlist.init();

    return Listing.db.transaction(async (session) => {

        // Find listing

        const listing = await Listing.findOne({
            id: listingId
        }).session(session);

        if (!listing) {
            throw createWatchlistError(
                'Listing not found',
                404
            );
        }

        // Check existing Watchlist entry

        const existingEntry = await Watchlist.findOne(
            filter
        ).session(session);

        const currentlyWatching = Boolean(existingEntry);

        // Prevent duplicate additions or removals

        if (currentlyWatching === shouldWatch) {

            return {
                message: shouldWatch
                    ? 'Listing is already in your watchlist'
                    : 'Listing is not in your watchlist',

                listingId,
                isWatching: shouldWatch,
                watchingCount: listing.watchingCount
            };
        }

        // Calculate new watching count

        const watchingCount = Math.max(
            0,
            (listing.watchingCount ?? 0) +
            (shouldWatch ? 1 : -1)
        );

        // Update listing count within transaction

        await Listing.updateOne(
            { id: listingId },
            {
                $set: {
                    watchingCount
                }
            },
            {
                session,
                runValidators: true
            }
        );

        if (shouldWatch) {

            // Add listing to Watchlist

            await Watchlist.create(
                [filter],
                { session }
            );

        } else {

            // Remove listing from Watchlist

            await Watchlist.deleteOne(
                filter,
                { session }
            );
        }

        return {
            message: shouldWatch
                ? 'Listing added to watchlist'
                : 'Listing removed from watchlist',

            listingId,
            isWatching: shouldWatch,
            watchingCount
        };
    });
}

// Add listing

export async function addToWatchlist(
    listingId,
    userId
) {

    return updateWatchlist(
        listingId,
        userId,
        true
    );
}

// Remove listing

export async function removeFromWatchlist(
    listingId,
    userId
) {

    return updateWatchlist(
        listingId,
        userId,
        false
    );
}

// Get all saved listings for the authenticated user

export async function getUserWatchlist(userId) {

    if (!userId) {
        throw createWatchlistError(
            'Please log in to view your watchlist',
            401
        );
    }

    const entries = await Watchlist.find({
        userId: String(userId)
    })
        .sort({ createdAt: -1 })
        .lean();

    if (entries.length === 0) {
        return [];
    }

    const listingIds = entries.map(
        entry => entry.listingId
    );

    const listings = await Listing.find({
        id: { $in: listingIds }
    })
        .select('-reservePrice -__v')
        .lean();

    const listingsById = new Map(
        listings.map(listing => [
            listing.id,
            listing
        ])
    );

    return entries
        .filter(entry =>
            listingsById.has(entry.listingId)
        )
        .map(entry => ({
            ...listingsById.get(entry.listingId),
            isWatching: true,
            savedAt: entry.createdAt
        }));
}