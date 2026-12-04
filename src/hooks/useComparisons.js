// State and data for the Comparisons page.
// The selected listing ids come from the URL (?ids=a,b,c), set by the
// Home page's ComparePanel, so a comparison survives a refresh and can be shared.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { fetchComparison } from '../services/Comparisons/compareApi.js';
import { announcement } from '../services/Comparisons/mockData.js';

// Matches the cap in useCompare.js and server/routes/compare.js.
const MAX_COMPARE_ITEMS = 3;

const parseIds = (value) =>
  (value ?? '').split(',').map((id) => id.trim()).filter(Boolean);

const useComparisons = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const idsParam = searchParams.get('ids') ?? '';
  const ids = useMemo(() => parseIds(idsParam), [idsParam]);

  // The last finished request, tagged with the ids it was for. Loading is
  // derived from it, so the effect never sets state synchronously.
  const [result, setResult] = useState({ key: '', listings: [], error: false });
  const [showBanner, setShowBanner] = useState(true);

  const requestKey = ids.join(',');
  const settled = result.key === requestKey;
  const loading = ids.length > 0 && !settled;
  const listings = ids.length > 0 && settled ? result.listings : [];
  const error = ids.length > 0 && settled && result.error;

  useEffect(() => {
    if (ids.length === 0) return undefined;

    const controller = new AbortController();

    fetchComparison(ids, { signal: controller.signal })
      .then((found) => setResult({ key: requestKey, listings: found, error: false }))
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, listings: [], error: true });
        }
      });

    return () => controller.abort();
  }, [ids, requestKey]);

  const clearComparison = () => setSearchParams({});

  // Merge fresh listing data (e.g. after a bid) into the compared listing.
  const updateListing = useCallback((updated) => {
    if (!updated?.id) return;
    setResult((current) => ({
      ...current,
      listings: current.listings.map((listing) =>
        listing.id === updated.id ? { ...listing, ...updated } : listing,
      ),
    }));
  }, []);

  // Similar listings "Compare" button: add a listing to the current comparison.
  const canAddMore = ids.length > 0 && ids.length < MAX_COMPARE_ITEMS;
  const addToComparison = (listing) => {
    if (!canAddMore || ids.includes(listing.id)) return;
    setSearchParams({ ids: [...ids, listing.id].join(',') });
  };

  const similarUrl = ids.length > 0
    ? `/api/compare/similar?ids=${encodeURIComponent(requestKey)}`
    : null;

  const dismissBanner = () => setShowBanner(false);

  return {
    listings,
    loading,
    error,
    isEmpty: ids.length === 0 || (!loading && !error && listings.length === 0),
    clearComparison,
    updateListing,
    showBanner,
    announcement,
    dismissBanner,
    ids,
    similarUrl,
    addToComparison: canAddMore ? addToComparison : undefined,
  };
};

export default useComparisons;
