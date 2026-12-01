import Listing from '../models/Listing.js';
import Bid from '../models/Bid.js';

function createBidError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;

    return error;
}

export function validateBid(listing, data) {

    // Check if listing exists

    if (!listing) {
        throw createBidError('Listing not found', 404);
    }

    // Check if auction is still open

    if (
        listing.status !== 'open' ||
        new Date(listing.closesAt).getTime() <= Date.now()
    ) {
        throw createBidError(
            'This auction has closed',
            409
        );
    }

    const { amount, delivery } = data || {};

    // Validate bid amount

    if (
        typeof amount !== 'number' ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        throw createBidError(
            'Invalid bid amount',
            400
        );
    }

    // Validate decimal places

    const amountInCents = Math.round(amount * 100);

    if (
        !Number.isSafeInteger(amountInCents) ||
        amount !== amountInCents / 100
    ) {
        throw createBidError(
            'Bid amount must have no more than two decimal places',
            400
        );
    }

    // Calculate minimum bid

    const minimumBid = Math.round(
        (listing.currentBid + 1) * 100
    ) / 100;

    if (amount < minimumBid) {
        throw createBidError(
            `Your bid is too low. Minimum bid is $${minimumBid.toFixed(2)}`,
            409
        );
    }

    // Validate delivery option

    if (!['pickup', 'shipping'].includes(delivery)) {
        throw createBidError(
            'Invalid delivery option',
            400
        );
    }

    if (
        delivery === 'pickup' &&
        !listing.pickupAllowed
    ) {
        throw createBidError(
            'Pickup is unavailable',
            400
        );
    }

    if (
        delivery === 'shipping' &&
        listing.shippingCost == null
    ) {
        throw createBidError(
            'Shipping is unavailable',
            400
        );
    }

    // Calculate delivery cost

    const shippingCost =
        delivery === 'shipping'
            ? listing.shippingCost
            : 0;

    // Calculate total

    const total = Math.round(
        (amount + shippingCost) * 100
    ) / 100;

    return {
        amount,
        delivery,
        shippingCost,
        total
    };
}


export async function placeBid(listingId, userId, data) {

    // Check authenticated user

    if (!userId) {
        throw createBidError(
            'Authentication required',
            401
        );
    }

    return Listing.db.transaction(async (session) => {

        // Find listing

        const listing = await Listing.findOne({
            id: listingId
        })
            .select('+reservePrice')
            .session(session);

        // Validate bid

        const validatedBid = validateBid(listing, data);

        // Update listing

        const updatedListing = await Listing.findOneAndUpdate(
            {
                id: listingId,
                status: 'open',
                closesAt: { $gt: new Date() },
                currentBid: listing.currentBid
            },
            {
                $set: {
                    currentBid: validatedBid.amount,
                    reserveMet:
                        validatedBid.amount >= listing.reservePrice
                },
                $inc: {
                    bidCount: 1
                }
            },
            {
                new: true,
                runValidators: true,
                session
            }
        ).select('-reservePrice -__v');

        if (!updatedListing) {
            throw createBidError(
                'The auction has changed. Please refresh and try again.',
                409
            );
        }

        // Save bid history

        const [bid] = await Bid.create(
            [
                {
                    listingId,
                    userId: String(userId),
                    ...validatedBid
                }
            ],
            { session }
        );

        // Return successful result

        return {
            message: 'Bid placed successfully',
            viewerStatus: 'leading',
            bid,
            listing: updatedListing
        };
    });
}

