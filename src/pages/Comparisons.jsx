// Comparisons page: Figma page 13:16569.
// Empty state: mobile 502 (13:16750), desktop 503 (13:16801).
// The header (Navbar) and Footer are rendered globally in App.jsx.
import ComparisonHeader from '../components/Comparisons/ComparisonHeader.jsx';
import EmptyCompare from '../components/Comparisons/EmptyCompare.jsx';
import AnnouncementBanner from '../components/Comparisons/AnnouncementBanner.jsx';
import SimilarListings from '../components/Comparisons/SimilarListings.jsx';
import useComparisons from '../hooks/useComparisons.js';

import styles from '../styles/Comparisons.module.css';

const Comparisons = () => {
  const {
    isEmpty,
    clearComparison,
    showBanner,
    announcement,
    dismissBanner,
    similarListings,
  } = useComparisons();

  return (
    <main className={styles.page}>
      <ComparisonHeader onClear={clearComparison} canClear={!isEmpty} />

      {/* TODO(step: filled comparison): render the comparison when items exist */}
      {isEmpty && <EmptyCompare />}

      {showBanner && <AnnouncementBanner message={announcement} onClose={dismissBanner} />}

      <SimilarListings listings={similarListings} />
    </main>
  );
};

export default Comparisons;
