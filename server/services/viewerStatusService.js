
import Bid from '../models/Bid.js';
import Purchase from '../models/Purchase.js';
import Offer from '../models/Offer.js';

// Determine viewer status

export function determineViewerStatus({
    listing,
    userId,
    highestBid = null,
    userBid = null,
    purchase = null,
    pendingOffer = null,
    now = Date.now()
}) {

    if (!userId) {
        return 'signed_out';
    }

    const currentUserId = String(userId);

    const auctionClosed =
        listing.status !== 'open' ||
        new Date(listing.closesAt).getTime() <= now;

    // Check whether item was purchased

    if (listing.status === 'sold') {

        if (
            purchase &&
            String(purchase.userId) === currentUserId
        ) {
            return 'won';
        }

        return 'closed';
    }

    // Check highest bidder

    const isHighestBidder =
        highestBid &&
        String(highestBid.userId) === currentUserId &&
        highestBid.amount === listing.currentBid;

    // Auction has ended

    if (auctionClosed) {

        if (
            isHighestBidder &&
            listing.reserveMet
        ) {
            return 'won';
        }

        return 'closed';
    }

    // User is currently leading

    if (isHighestBidder) {
        return 'leading';
    }

    // User has been outbid

    if (
        userBid &&
        userBid.amount < listing.currentBid
    ) {
        return 'outbid';
    }

    // User has submitted an offer

    if (pendingOffer) {
        return 'offer_pending';
    }

    return 'signed_in';
}

// Get viewer information from MongoDB

export async function getViewerState(
    listing,
    userId
) {

    if (!userId) {
        return {
            viewerStatus: 'signed_out',
            pendingOffer: null
        };
    }

    const currentUserId = String(userId);

    const [
        highestBid,
        userBid,
        purchase,
        pendingOffer
    ] = await Promise.all([

        // Highest bid

        Bid.findOne({
            listingId: listing.id
        })
            .sort({
                amount: -1,
                createdAt: -1,
                _id: -1
            })
            .lean(),

        // Current user's highest bid

        Bid.findOne({
            listingId: listing.id,
            userId: currentUserId
        })
            .sort({
                amount: -1,
                createdAt: -1
            })
            .lean(),

        // Purchase information

        Purchase.findOne({
            listingId: listing.id
        }).lean(),

        // Latest pending offer

        Offer.findOne({
            listingId: listing.id,
            userId: currentUserId,
            status: 'pending'
        })
            .sort({
                createdAt: -1,
                _id: -1
            })
            .lean()

    ]);

    const now = Date.now();

    const viewerStatus = determineViewerStatus({
        listing,
        userId: currentUserId,
        highestBid,
        userBid,
        purchase,
        pendingOffer,
        now
    });

    const auctionClosed =
        listing.status !== 'open' ||
        new Date(listing.closesAt).getTime() <= now;

    return {
        viewerStatus,

        pendingOffer:
            pendingOffer && !auctionClosed
                ? {
                    amount: pendingOffer.amount,
                    status: pendingOffer.status
                }
                : null
    };
}
