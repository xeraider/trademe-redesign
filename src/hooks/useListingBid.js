// Bid flow for pages that show listings but aren't the listing page itself
// (e.g. Comparisons). Mirrors the rules in src/pages/ListingPage.jsx:
// login check first, no bids on closed auctions, live refresh while the
// BidModal is open, and a 401 sends the user to login.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import useAuth from './useAuth.js';

const isAuctionClosed = (listing) =>
  listing.status !== 'open' ||
  new Date(listing.closesAt).getTime() <= Date.now();

const fetchListing = async (id, signal) => {
  const response = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
    signal,
    cache: 'no-store',
    credentials: 'same-origin',
  });

  if (!response.ok) throw new Error('Unable to load this listing. Please try again.');

  return response.json();
};

const useListingBid = ({ returnTo, onListingUpdated } = {}) => {
  const navigate = useNavigate();
  const { clearUser } = useAuth();

  const [bidListing, setBidListing] = useState(null);
  const [bidResult, setBidResult] = useState(null);
  const [checkingId, setCheckingId] = useState(null);
  const [authError, setAuthError] = useState('');

  const openControllerRef = useRef(null);

  // Prevent outdated refreshes overwriting state during a bid POST.
  const requestState = useRef({ submitting: false, version: 0 });

  useEffect(() => () => openControllerRef.current?.abort(), []);

  const redirectToLogin = useCallback(() => {
    navigate('/login', { state: { returnTo } });
  }, [navigate, returnTo]);

  // ==========================================
  // Open the BidModal (login check + fresh listing)
  // ==========================================

  const openBid = async (listing) => {
    if (!listing?.id || openControllerRef.current) return;
    if (isAuctionClosed(listing)) return;

    const controller = new AbortController();
    openControllerRef.current = controller;

    setCheckingId(listing.id);
    setAuthError('');

    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      if (response.status === 401) {
        clearUser();
        redirectToLogin();
        return;
      }

      if (!response.ok) {
        throw new Error('Unable to verify your login. Please try again.');
      }

      const data = await response.json();
      if (controller.signal.aborted) return;

      if (!data.user?.id) {
        throw new Error('Unable to verify your account.');
      }

      const fresh = await fetchListing(listing.id, controller.signal);
      if (controller.signal.aborted) return;

      if (isAuctionClosed(fresh)) {
        onListingUpdated?.(fresh);
        throw new Error('This auction has closed.');
      }

      setBidListing(fresh);
    } catch (err) {
      if (!controller.signal.aborted) {
        setAuthError(err.message || 'Unable to verify your login.');
      }
    } finally {
      openControllerRef.current = null;
      if (!controller.signal.aborted) setCheckingId(null);
    }
  };

  // ==========================================
  // Refresh the listing every 3 seconds while bidding
  // ==========================================

  const bidListingId = bidListing?.id;

  useEffect(() => {
    if (!bidListingId) return undefined;

    const controller = new AbortController();
    let isRefreshing = false;

    const refresh = async () => {
      if (isRefreshing || requestState.current.submitting) return;

      isRefreshing = true;
      const requestVersion = requestState.current.version;

      try {
        const data = await fetchListing(bidListingId, controller.signal);

        if (
          !controller.signal.aborted &&
          !requestState.current.submitting &&
          requestVersion === requestState.current.version
        ) {
          setBidListing((current) => (current?.id === bidListingId ? data : current));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error('Failed to refresh listing', err);
        }
      } finally {
        isRefreshing = false;
      }
    };

    const interval = setInterval(refresh, 3000);

    return () => {
      clearInterval(interval);
      controller.abort();
    };
  }, [bidListingId]);

  // ==========================================
  // Submit bid (called by BidModal)
  // ==========================================

  const submitBid = async (bidData) => {
    if (!bidListing) return;

    if (requestState.current.submitting) {
      throw new Error('Another request is already in progress');
    }

    requestState.current.submitting = true;
    requestState.current.version += 1;

    let response;
    let result;

    try {
      response = await fetch(
        `/api/listings/${encodeURIComponent(bidListing.id)}/bids`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(bidData),
        },
      );

      // Session expired or user not logged in
      if (response.status === 401) {
        clearUser();
        setBidListing(null);
        redirectToLogin();
        throw new Error('Please log in to continue');
      }

      result = await response.json();
    } finally {
      requestState.current.submitting = false;
      requestState.current.version += 1;
    }

    if (!response.ok) {
      throw new Error(result.message || result.error || 'Failed to place bid');
    }

    if (result.listing) onListingUpdated?.(result.listing);

    setBidListing(null);
    setBidResult(result);
  };

  return {
    bidListing,
    openBid,
    closeBid: () => setBidListing(null),
    submitBid,
    bidResult,
    clearBidResult: () => setBidResult(null),
    isCheckingAuth: checkingId != null,
    checkingId,
    authError,
  };
};

export default useListingBid;
