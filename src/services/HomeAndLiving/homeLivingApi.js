// Data access for the Home & living page (Dan).
// Returns mock data for now. Each function is async so the page won't need
// to change when it switches to the real backend.
import { categories, featuredListings, recentSearches, suggestedSearches } from './mockData.js';

// TODO: switch to fetch('/api/home-living/categories') once the route exists
export async function getCategories() {
  return categories;
}

const formatClosing = (closesAt) => {
  const diff = new Date(closesAt) - Date.now();
  if (!(diff > 0)) return 'Auction closed';
  const hours = Math.ceil(diff / 3600000);
  if (hours <= 24) return `Closes in ${hours} hour${hours === 1 ? '' : 's'}`;
  const days = Math.ceil(hours / 24);
  return `Closes in ${days} day${days === 1 ? '' : 's'}`;
};

const formatDelivery = ({ shippingCost, pickupAllowed }) => {
  if (shippingCost === 0) return 'Free shipping';
  if (shippingCost > 0) return `Shipping $${shippingCost}`;
  return pickupAllowed ? 'Pickup only' : '';
};

// Maps a listing from the API (Sanzhar's Listing model) to what the page shows.
// `listing` keeps the full API object for Sanzhar's card later.
const toFeatured = (listing) => ({
  id: listing.id,
  title: listing.title,
  price: `Current bid $${listing.currentBid}`,
  location: [listing.location?.city, formatDelivery(listing)].filter(Boolean).join(' · '),
  closing: formatClosing(listing.closesAt),
  image: listing.photos?.[0] ?? null,
  href: `/listings/${encodeURIComponent(listing.id)}`,
  listing,
});

// Real data from MongoDB through /api/home-living/featured. Falls back to the
// mock listings when the backend isn't running (e.g. only `npm run dev`).
export async function getFeaturedListings() {
  try {
    const res = await fetch('/api/home-living/featured?limit=2');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { listings } = await res.json();
    if (!listings?.length) throw new Error('no listings (has `npm run seed` been run?)');
    return listings.map(toFeatured);
  } catch (err) {
    console.warn(`[home-living] featured listings: using mock data (${err.message})`);
    return featuredListings;
  }
}

// TODO: switch to fetch('/api/home-living/recent-searches') once the route exists
export async function getRecentSearches() {
  return recentSearches;
}

// TODO: switch to fetch('/api/home-living/suggested-searches') once the route exists
export async function getSuggestedSearches() {
  return suggestedSearches;
}

// Flattens the category tree and returns categories whose label matches the
// query, for the "Matching categories" list in the search overlay.
// TODO: switch to fetch(`/api/home-living/search?q=${q}`) once the route exists
export async function searchCategories(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const flat = categories.flatMap((c) => [
    c,
    ...(c.children ?? []).filter((child) => child.slug !== c.slug),
  ]);
  // Searching "sofa" should surface Home & living plus the sofa-type
  // categories, as in Figma screen 11.
  const synonyms = { sofa: ['lounge-suites', 'sofas'] };
  const extra = synonyms[q] ?? [];

  const matches = flat.filter(
    (c) => c.label.toLowerCase().includes(q) || extra.includes(c.slug),
  );
  return [{ slug: 'home-living', label: 'Home & living' }, ...matches].slice(0, 4);
}
