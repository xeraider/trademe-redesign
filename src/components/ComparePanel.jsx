import { Link } from 'react-router-dom';
import { comparisonsPath } from '../services/Comparisons/compareApi.js';
import styles from '../styles/Home.module.css';

const ComparePanel = ({ auctions, compareIds, onClear, className = '' }) => (
  <section className={`${styles.comparePanel} ${className}`} aria-label="Compare listings">
    <img className={styles.compareIcon} src="/assets/compare.svg" alt="" />
    <div className={styles.compareCopy}>
      <h2>Compare listings?</h2>
      <p>Add two or more items to see them side by side.</p>
    </div>
    <div className={styles.compareSlots} aria-live="polite">
      {[0, 1, 2].map((slot) => {
        const auction = auctions.find((item) => item.id === compareIds[slot]);
        if (auction) {
          return (
            <div className={`${styles.compareSlot} ${styles.compareSlotFilled}`} key={slot} title={auction.title}>
              <img className={styles.compareSlotImage} src={auction.image} alt={auction.title} draggable={false} />
            </div>
          );
        }
        return (
          <div className={styles.compareSlot} key={slot}>
            <span aria-hidden="true">+</span>
            <span>{`Item ${slot + 1}`}</span>
          </div>
        );
      })}
    </div>
    <button
      type="button"
      className={styles.compareClear}
      onClick={onClear}
      disabled={compareIds.length === 0}
      aria-label="Clear all selected listings"
    >
      Clear
    </button>
    <Link
      className={`${styles.compareButton} ${compareIds.length < 2 ? styles.compareButtonDisabled : ''}`}
      to={comparisonsPath(compareIds)}
      aria-disabled={compareIds.length < 2}
      onClick={(event) => {
        if (compareIds.length < 2) event.preventDefault();
      }}
    >
      Compare
    </Link>
  </section>
);

export default ComparePanel;
