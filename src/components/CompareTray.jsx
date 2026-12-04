import { Link } from 'react-router-dom';
import { comparisonsPath } from '../services/Comparisons/compareApi.js';
import styles from '../styles/CompareTray.module.css';

// Floating compare tray shown on mobile (Home, Marketplace) — Figma "Compare Tray".
// Desktop keeps the static ComparePanel; this tray is hidden there via CSS.

const CompareTray =({ auctions, compareIds, onClear }) => {
  const count = compareIds.length;

  if (count === 0) return null;

  const canCompare = count >= 2;
  const remaining = 2 - count;
  const helper = canCompare
    ? 'Ready to compare'
    : `Add ${remaining} more item${remaining === 1 ? '' : 's'} to compare`;

  return (
      <aside className={styles.tray} aria-label="Selected listings for comparison">
        <div className={styles.thumbnails}>
          {[0, 1, 2].map((slot) => {
            const auction = auctions.find((item) => item.id === compareIds[slot]);
            return auction ? (
              <img
                key={slot}
                className={styles.thumb}
                src={auction.image}
                alt={auction.title}
                title={auction.title}
                draggable={false}
              />
            ) : (
              <span key={slot} className={styles.emptySlot} aria-hidden="true" />
            );
          })}
        </div>

        <div className={styles.text}>
          <p className={styles.title}>Compare ({count})</p>
          <p className={styles.helper} role="status">{helper}</p>
        </div>

        <button
          type="button"
          className={styles.clear}
          onClick={onClear}
          aria-label="Clear all selected listings"
        >
          Clear
        </button>

        <Link
          className={`${styles.compare} ${canCompare ? '' : styles.compareDisabled}`}
          to={comparisonsPath(compareIds)}
          aria-disabled={!canCompare}
          onClick={(event) => {
            if (!canCompare) event.preventDefault();
          }}
        >
          Compare
        </Link>
      </aside>
  );
};

export default CompareTray;
