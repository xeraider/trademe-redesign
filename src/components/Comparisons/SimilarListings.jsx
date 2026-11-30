// "Recently Viewed" row (mobile 13:16760) / "Similar listings" row (desktop 13:16816).
// Listing cards belong to Sanzhar and are placeholders here.
import Placeholder from './Placeholder.jsx';
import styles from '../../styles/Comparisons/SimilarListings.module.css';

const SimilarListings = ({
  listings,
  mobileTitle = 'Recently Viewed',
  desktopTitle = 'Similar listings',
}) => (
  <section className={styles.section} aria-labelledby="similar-listings-title">
    <div className={styles.rowHeader}>
      <h2 id="similar-listings-title" className={styles.title}>
        <span className={styles.mobileTitle}>{mobileTitle}</span>
        <span className={styles.desktopTitle}>{desktopTitle}</span>
      </h2>

      {/* Desktop only. TODO: enable once listings can be selected for comparison */}
      <button type="button" className={styles.compareSelected} disabled>
        Compare selected
      </button>
    </div>

    <ul className={styles.cards}>
      {listings.map((listing) => (
        <li key={listing.id} className={styles.cardSlot}>
          {/* TODO: swap for Sanzhar's ListingCard, passing `listing` */}
          <Placeholder label="Listing card — owned by Sanzhar" className={styles.card}>
            <span>{listing.title}</span>
          </Placeholder>
        </li>
      ))}
    </ul>
  </section>
);

export default SimilarListings;
