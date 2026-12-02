import { Link } from 'react-router-dom';
import { comparisonsPath } from '../services/Comparisons/compareApi.js';
import styles from '../styles/Home.module.css';

const ComparePanel = ({ auctions, compareIds }) => (
  <section className={styles.comparePanel} aria-label="Compare listings">
    <img className={styles.compareIcon} src="/assets/compare.svg" alt="" />
    <div className={styles.compareCopy}>
      <h2>Compare listings?</h2>
      <p>Add two or more items to see them side by side.</p>
    </div>
    <div className={styles.compareSlots} aria-live="polite">
      {[0, 1, 2].map((slot) => {
        const auction = auctions.find((item) => item.id === compareIds[slot]);
        return (
          <div className={styles.compareSlot} key={slot}>
            <span aria-hidden="true">{auction ? '✓' : '+'}</span>
            <span>{auction ? auction.title : `Item ${slot + 1}`}</span>
          </div>
        );
      })}
    </div>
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
