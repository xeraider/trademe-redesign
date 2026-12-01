
import Listing from '../models/Listing.js';
import Offer from '../models/Offer.js';

function createOfferError(message, statusCode) {

    const error = new Error(message);
    error.statusCode = statusCode;

    return error;
}

// Validate offer

export function validateOffer(listing, data) {

    // Check if listing exists

    if (!listing) {
        throw createOfferError(
            'Listing not found',
            404
        );
    }

    // Check listing status

    if (
        listing.status !== 'open' ||
        new Date(listing.closesAt).getTime() <= Date.now()
    ) {
        throw createOfferError(
            'This listing is no longer available',
            409
        );
    }

    // Check if seller accepts offers

    if (!listing.acceptsOffers) {
        throw createOfferError(
            'This listing does not accept offers',
            400
        );
    }

    // Check Buy Now availability

    if (
        listing.buyNowPrice == null ||
        listing.buyNowPrice <= 0
    ) {
        throw createOfferError(
            'Make an offer is unavailable for this listing',
            400
        );
    }

    const {
        amount,
        message = ''
    } = data || {};

    // Validate offer amount

    if (
        typeof amount !== 'number' ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        throw createOfferError(
            'Enter a valid offer amount greater than $0',
            400
        );
    }

    // Check decimal places

    const cents = Math.round(amount * 100);

    if (
        !Number.isSafeInteger(cents) ||
        Number(amount.toFixed(2)) !== amount
    ) {
        throw createOfferError(
            'Offer must have no more than two decimal places',
            400
        );
    }

    // Offer must be below Buy Now price

    if (amount >= listing.buyNowPrice) {
        throw createOfferError(
            'Your offer must be less than the Buy Now price',
            400
        );
    }

    // Validate optional message

    if (typeof message !== 'string') {
        throw createOfferError(
            'Invalid message',
            400
        );
    }

    if (message.trim().length > 500) {
        throw createOfferError(
            'Message cannot exceed 500 characters',
            400
        );
    }

    return {
        amount,
        message: message.trim()
    };
}

// Submit offer

export async function makeOffer(
    listingId,
    userId,
    data
) {

    // Require authentication

    if (!userId) {
        throw createOfferError(
            'Authentication required',
            401
        );
    }

    await Offer.init();

    return Listing.db.transaction(async (session) => {

        // Find listing

        const listing = await Listing.findOne({
            id: listingId
        }).session(session);

        // Validate offer

        const validatedOffer = validateOffer(
            listing,
            data
        );

        // Check availability and prevent
        // conflicts with concurrent purchases

        const updatedListing = await Listing.findOneAndUpdate(
            {
                id: listingId,
                status: 'open',
                acceptsOffers: true,
                closesAt: { $gt: new Date() },
                buyNowPrice: listing.buyNowPrice
            },
            {
                $inc: {
                    __v: 1
                }
            },
            {
                new: true,
                session
            }
        ).select('-reservePrice -__v');

        if (!updatedListing) {
            throw createOfferError(
                'This listing is no longer accepting offers',
                409
            );
        }

        // Save offer

        const [offer] = await Offer.create(
            [
                {
                    listingId,
                    userId: String(userId),
                    ...validatedOffer,
                    status: 'pending'
                }
            ],
            { session }
        );

        // Return successful result

        return {
            message: 'Offer submitted successfully',
            viewerStatus: 'offer_pending',
            offer,
            listing: updatedListing
        };
    });
}
