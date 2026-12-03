import { useRef } from 'react';
import { Link } from 'react-router-dom';
import styles from '../styles/Home.module.css';

function AuctionCard({ auction, selected, onToggle }) {
  const listingPath = `/listings/${encodeURIComponent(auction.id)}`;

  return (
    <article className={styles.auctionCard}>
      <Link className={styles.auctionImageLink} to={listingPath} aria-label={`View ${auction.title}`}>
        <img className={styles.auctionImage} src={auction.image} alt={auction.title} />
      </Link>
      <h3>{auction.title}</h3>
      <p className={styles.auctionBid}>Current bid {auction.bid}</p>
      <p className={styles.auctionMeta}>{auction.location}<span>·</span>{auction.delivery}</p>
      <p className={styles.auctionMeta}>{auction.closing}</p>
      <div className={styles.auctionActions}>
        <button
          className={`${styles.comparePill} ${selected ? styles.comparePillSelected : ''}`}
          type="button"
          aria-pressed={selected}
          onClick={onToggle}
        >
          {selected ? 'Added' : 'Compare'}
        </button>
        <Link className={styles.viewListing} to={listingPath}>View listing</Link>
      </div>
    </article>
  );
}

const PopularAuctionsSection = ({
  auctions,
  loading,
  error,
  compareIds,
  onToggleCompare,
  title = 'Popular auctions',
  className = '',
}) => {
  const carouselRef = useRef(null);
  const scrollCarousel = (direction) => {
    carouselRef.current?.scrollBy({ left: direction * 275, behavior: 'smooth' });
  };

  return (
    <section className={`${styles.auctionsSection} ${className}`} aria-label={title}>
      <h2>{title}</h2>
      {loading && <p role="status">Loading auctions…</p>}
      {error && <p role="alert">Popular auctions could not be loaded. Please try again later.</p>}
      <div className={styles.carousel}>
        <button
          className={`${styles.carouselArrow} ${styles.carouselArrowLeft}`}
          type="button"
          aria-label="Show previous auctions"
          onClick={() => scrollCarousel(-1)}
        >
          <img src="/assets/arrow-left.svg" alt="" />
        </button>
        <div className={styles.auctionTrack} ref={carouselRef}>
          {auctions.map((auction) => (
            <AuctionCard
              key={auction.id}
              auction={auction}
              selected={compareIds.includes(auction.id)}
              onToggle={() => onToggleCompare(auction.id)}
            />
          ))}
        </div>
        <button
          className={`${styles.carouselArrow} ${styles.carouselArrowRight}`}
          type="button"
          aria-label="Show more auctions"
          onClick={() => scrollCarousel(1)}
        >
          <img src="/assets/arrow-right.svg" alt="" />
        </button>
      </div>
    </section>
  );
};

export default PopularAuctionsSection;
