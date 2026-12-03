import Listing from '../models/Listing.js';

const formatBid = (amount) => `$${amount ?? 0}`;

const formatLocation = (location = {}) =>
  location.city || location.suburb || 'Location unavailable';

const formatDelivery = ({ pickupAllowed, shippingCost }) => {
  if (shippingCost === 0) return 'Free shipping';
  if (shippingCost > 0) return `Shipping $${shippingCost}`;
  if (pickupAllowed) return 'Pickup only';
  return 'Delivery unavailable';
};

const formatClosing = (closesAt) => {
  const remaining = new Date(closesAt).getTime() - Date.now();
  if (!(remaining > 0)) return 'Auction closed';

  const days = Math.ceil(remaining / (24 * 60 * 60 * 1000));
  return `Closes in ${days} day${days === 1 ? '' : 's'}`;
};

// Return MongoDB listings in the response shape used by the auction carousel.
export async function getPopularAuctions() {
  const listings = await Listing.find({
    isPopular: true,
    status: 'open',
  })
    .select('id title currentBid location pickupAllowed shippingCost closesAt photos listingNumber')
    .sort({ listingNumber: 1 })
    .lean();

  return listings.map((listing) => ({
    id: listing.id,
    title: listing.title,
    bid: formatBid(listing.currentBid),
    location: formatLocation(listing.location),
    delivery: formatDelivery(listing),
    closing: formatClosing(listing.closesAt),
    image: listing.photos?.[0] ?? '',
  }));
}
