// Comparisons page: Figma page 13:16569.
// Empty state: mobile 502 (13:16750), desktop 503 (13:16801).
// Filled state: mobile 501 (13:16697), desktop 504 (13:16833).
// The listings to compare come from ?ids=a,b,c (set by the Home ComparePanel).
// The header (Navbar) and Footer are rendered globally in App.jsx.
import { useLocation } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb.jsx';
import ComparisonHeader from '../components/Comparisons/ComparisonHeader.jsx';
import EmptyCompare from '../components/Comparisons/EmptyCompare.jsx';
import CompareGrid from '../components/Comparisons/CompareGrid.jsx';
import AnnouncementBanner from '../components/Comparisons/AnnouncementBanner.jsx';
import SimilarListings from '../components/Listing/SimilarListings.jsx';
import BidModal from '../components/BidModal.jsx';
import BidSuccessModal from '../components/Listing/BidSuccessModal.jsx';
import useComparisons from '../hooks/useComparisons.js';
import useListingBid from '../hooks/useListingBid.js';

import styles from '../styles/Comparisons.module.css';

const Comparisons = () => {
  const location = useLocation();

  const {
    listings,
    loading,
    error,
    isEmpty,
    clearComparison,
    updateListing,
    showBanner,
    announcement,
    dismissBanner,
    ids,
    similarUrl,
    addToComparison,
  } = useComparisons();

  // Same bid rules as the listing page (login check, live refresh, BidModal).
  const {
    bidListing,
    openBid,
    closeBid,
    submitBid,
    bidResult,
    clearBidResult,
    isCheckingAuth,
    checkingId,
    authError,
  } = useListingBid({
    returnTo: `${location.pathname}${location.search}`,
    onListingUpdated: updateListing,
  });

  const renderComparison = () => {
    if (loading) return <p className={styles.status} role="status">Loading comparison…</p>;
    if (error) {
      return (
        <p className={styles.status} role="alert">
          We couldn&apos;t load these listings. Please try again.
        </p>
      );
    }
    if (isEmpty) return <EmptyCompare />;
    return (
      <CompareGrid
        listings={listings}
        onPlaceBid={openBid}
        isCheckingAuth={isCheckingAuth}
        checkingId={checkingId}
      />
    );
  };

  return (
    <main className={styles.page}>
      <Breadcrumb />

      <ComparisonHeader onClear={clearComparison} canClear={!isEmpty} />

      {authError && (
        <p className={styles.status} role="alert">{authError}</p>
      )}

      {renderComparison()}

      {/* Figma 504 has no banner once items are being compared. */}
      {isEmpty && showBanner && (
        <AnnouncementBanner message={announcement} onClose={dismissBanner} />
      )}

      {/* Similar to the listings being compared; hidden when nothing is compared. */}
      {!isEmpty && similarUrl && (
        <div className={styles.similar}>
          <SimilarListings
            sourceUrl={similarUrl}
            selectedIds={ids}
            onCompare={addToComparison}
          />
        </div>
      )}

      {/* Place a Bid Modal */}
      {bidListing && (
        <BidModal
          key={bidListing.id}
          listing={bidListing}
          onClose={closeBid}
          onSubmit={submitBid}
        />
      )}

      {/* Bid Success Modal */}
      {bidResult && (
        <BidSuccessModal result={bidResult} onClose={clearBidResult} />
      )}
    </main>
  );
};

export default Comparisons;
