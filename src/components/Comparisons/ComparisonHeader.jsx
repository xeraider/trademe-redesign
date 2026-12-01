// Page title + intro bar for the Comparisons page.
// Mobile: breadcrumb-style title (13:16795) + intro bar (13:16751/13:16757).
// Desktop: large title (13:16804) + intro bar with "Clear Comparison list" (13:16812/13:16814/13:16829–31).
import closeIcon from '../../assets/Comparisons/icon-close.svg';
import styles from '../../styles/Comparisons/ComparisonHeader.module.css';

const ComparisonHeader = ({ onClear, canClear = false }) => (
  <header className={styles.header}>
    <h1 className={styles.title}>
      <span className={styles.chevron} aria-hidden="true">‹</span>
      Compare Listings
    </h1>

    <div className={styles.intro}>
      <p className={styles.introText}>
        Compare listings side by side to make the best decision.
      </p>

      {/* Desktop only (hidden on mobile in Figma 502) */}
      <button
        type="button"
        className={styles.clearButton}
        onClick={onClear}
        disabled={!canClear}
      >
        <span className={styles.clearLabel}>Clear Comparison list</span>
        <img src={closeIcon} width="27" height="28" alt="" />
      </button>
    </div>
  </header>
);

export default ComparisonHeader;
