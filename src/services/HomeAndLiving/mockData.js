// Mock data for the Home & living page (Dan).
// Replace with real API data once server/routes/homeLiving.js has endpoints.
import woodenTableSet from '../../assets/HomeAndLiving/wooden-table-set.jpg';
import greySofa from '../../assets/HomeAndLiving/grey-2-seater-sofa.png';

export const ALL_HOME_LIVING = { slug: 'home-living', label: 'All Home & living' };

// Top-level categories (Figma screen 12) and the Lounge, dining & hall
// subcategories (Figma screen 13).
export const categories = [
  ALL_HOME_LIVING,
  {
    slug: 'lounge-dining-hall',
    label: 'Lounge, dining & hall',
    children: [
      { slug: 'lounge-dining-hall', label: 'All Lounge, dining & hall' },
      { slug: 'lounge-suites', label: 'Lounge suites' },
      { slug: 'sofas', label: 'Sofas' },
      { slug: 'armchairs', label: 'Armchairs' },
      { slug: 'dining-tables', label: 'Dining tables' },
      { slug: 'dining-chairs', label: 'Dining chairs' },
    ],
  },
  { slug: 'bedroom-furniture', label: 'Bedroom furniture' },
  { slug: 'kitchen', label: 'Kitchen' },
  { slug: 'home-decor', label: 'Home decor' },
  { slug: 'outdoor-living', label: 'Outdoor living' },
];

// "Furniture to get you started" (Figma screen 01): offline fallback when the
// backend isn't running. Same shape as the Listing model / API, so Sanzhar's
// shared ListingCard renders it as-is. Ids match the seed data (server/data/listingsSeed.js).
const DAY = 24 * 60 * 60 * 1000;

export const featuredListings = [
  {
    id: 'table',
    title: 'Wooden table set',
    photos: [woodenTableSet],
    currentBid: 150,
    condition: 'Used - good',
    location: { city: 'Auckland', suburb: '' },
    pickupAllowed: true,
    shippingCost: null,
    closesAt: new Date(Date.now() + DAY).toISOString(),
    status: 'open',
  },
  {
    id: 'sofa',
    title: 'Grey 2-seater sofa',
    photos: [greySofa],
    currentBid: 60,
    condition: 'Used - good',
    location: { city: 'Wellington', suburb: '' },
    pickupAllowed: true,
    shippingCost: null,
    closesAt: new Date(Date.now() + 2 * DAY).toISOString(),
    status: 'open',
  },
];

export const recentSearches = ['blue leather sofa'];

// Shown in the header search dropdown before anything is typed (Figma 11A)
export const suggestedSearches = ['sofa'];
