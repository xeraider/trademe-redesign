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

// "Furniture to get you started" (Figma screen 01). Shape is a suggestion
// for Sanzhar's listing card; agree on it before wiring the real card.
export const featuredListings = [
  {
    id: 'wooden-table-set',
    title: 'Wooden table set',
    price: 'Current bid $150',
    location: 'Auckland · Pickup only',
    closing: 'Closes in 1 day',
    image: woodenTableSet,
  },
  {
    id: 'grey-2-seater-sofa',
    title: 'Grey 2-seater sofa',
    price: 'Current bid $60',
    location: 'Wellington · Pickup only',
    closing: 'Closes in 2 days',
    image: greySofa,
  },
];

export const recentSearches = ['blue leather sofa'];

// Shown in the header search dropdown before anything is typed (Figma 11A)
export const suggestedSearches = ['sofa'];
