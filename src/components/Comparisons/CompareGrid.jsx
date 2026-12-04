// Filled comparison: one column per listing (photo carousel above its details).
// Desktop: Figma 504 "Compare images" 13:16837 + "Comparison Content" 13:16858–60.
// Mobile: Figma 501 (columns scroll sideways).
import CompareImageCarousel from './CompareImageCarousel.jsx';
import ComparisonCard from './ComparisonCard.jsx';
import styles from '../../styles/Comparisons/CompareGrid.module.css';

const CompareGrid = ({ listings, onPlaceBid, isCheckingAuth, checkingId }) => (
  <section className={styles.grid} aria-label="Listings being compared">
    {listings.map((listing) => (
      <div key={listing.id} className={styles.column}>
        <CompareImageCarousel photos={listing.photos} title={listing.title} />
        <ComparisonCard
          listing={listing}
          onPlaceBid={onPlaceBid}
          isCheckingAuth={isCheckingAuth}
          isChecking={checkingId === listing.id}
        />
      </div>
    ))}
  </section>
);

export default CompareGrid;
