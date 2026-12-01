
import Listing from '../models/Listing.js';
import Purchase from '../models/Purchase.js';

function createPurchaseError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;

    return error;
}

// Validate purchase

export function validatePurchase(listing, data) {

    // Check if listing exists

    if (!listing) {
        throw createPurchaseError(
            'Listing not found',
            404
        );
    }

    // Check auction status

    if (
        listing.status !== 'open' ||
        new Date(listing.closesAt).getTime() <= Date.now()
    ) {
        throw createPurchaseError(
            'This listing is no longer available',
            409
        );
    }

    // Check Buy Now availability

    if (
        listing.buyNowPrice == null ||
        listing.buyNowPrice <= 0
    ) {
        throw createPurchaseError(
            'Buy Now is unavailable for this listing',
            400
        );
    }

    const { delivery } = data || {};

    // Validate delivery option

    if (!['pickup', 'shipping'].includes(delivery)) {
        throw createPurchaseError(
            'Invalid delivery option',
            400
        );
    }

    if (
        delivery === 'pickup' &&
        !listing.pickupAllowed
    ) {
        throw createPurchaseError(
            'Pickup is unavailable',
            400
        );
    }

    if (
        delivery === 'shipping' &&
        listing.shippingCost == null
    ) {
        throw createPurchaseError(
            'Shipping is unavailable',
            400
        );
    }

    // Calculate purchase price

    const amount = listing.buyNowPrice;

    const shippingCost =
        delivery === 'shipping'
            ? listing.shippingCost
            : 0;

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

// Complete purchase

export async function buyNow(
    listingId,
    userId,
    data,
    { simulatePaymentFailure = false } = {}
) {

    // Require authenticated user

    if (!userId) {
        throw createPurchaseError(
            'Authentication required',
            401
        );
    }

    await Purchase.init();

    return Listing.db.transaction(async (session) => {

        // Find listing

        const listing = await Listing.findOne({
            id: listingId
        }).session(session);

        // Validate purchase

        const validatedPurchase = validatePurchase(
            listing,
            data
        );

        // Simulate payment failure for testing

        if (simulatePaymentFailure) {
            throw createPurchaseError(
                'Payment failed. Please try again.',
                402
            );
        }

        // Mark listing as sold

        const updatedListing = await Listing.findOneAndUpdate(
            {
                id: listingId,
                status: 'open',
                closesAt: { $gt: new Date() },
                buyNowPrice: listing.buyNowPrice
            },
            {
                $set: {
                    status: 'sold'
                }
            },
            {
                new: true,
                runValidators: true,
                session
            }
        ).select('-reservePrice -__v');

        if (!updatedListing) {
            throw createPurchaseError(
                'This listing is no longer available',
                409
            );
        }

        // Save purchase

        const [purchase] = await Purchase.create(
            [
                {
                    listingId,
                    userId: String(userId),
                    ...validatedPurchase,
                    paymentStatus: 'simulated'
                }
            ],
            { session }
        );

        // Return successful result

        return {
            message: 'Purchase successful',
            viewerStatus: 'won',
            purchase,
            listing: updatedListing
        };
    });
}
