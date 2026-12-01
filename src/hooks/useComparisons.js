// State and data for the Comparisons page.
// Separate from useCompare (used by the Home page's ComparePanel).
// TODO: swap the mock data for shared compare state / API once the backend exists.
import { useState } from 'react';
import { announcement, similarListings } from '../services/Comparisons/mockData.js';

const useComparisons = () => {
  const [compareItems, setCompareItems] = useState([]);
  const [showBanner, setShowBanner] = useState(true);

  const clearComparison = () => setCompareItems([]);
  const dismissBanner = () => setShowBanner(false);

  return {
    compareItems,
    isEmpty: compareItems.length === 0,
    clearComparison,
    showBanner,
    announcement,
    dismissBanner,
    similarListings,
  };
};

export default useComparisons;
