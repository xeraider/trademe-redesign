// One listing's details column: Figma "Comparison Content" 13:16858.
import { Link } from 'react-router-dom';

import styles from '../../styles/Comparisons/ComparisonCard.module.css';

const DAY_MS = 86400000;
const EMPTY = '—';

const formatMoney = (value) =>
  value == null
    ? EMPTY
    : value.toLocaleString('en-NZ', {
        style: 'currency',
        currency: 'NZD',
        currencyDisplay: 'narrowSymbol',
        minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      });

const formatListedAgo = (listedAt) => {
  if (!listedAt) return null;
  const days = Math.floor((Date.now() - new Date(listedAt)) / DAY_MS);
  if (days <= 0) return 'Listed today';
  return `Listed ${days} ${days === 1 ? 'day' : 'days'} ago`;
};

const formatShipping = (shippingCost) => {
  if (shippingCost == null) return 'Pickup only';
  if (shippingCost === 0) return 'Free';
  return `From $${shippingCost.toFixed(2)}`;
};

const formatDelivery = ({ pickupAllowed, shippingCost }) => {
  if (!pickupAllowed) return shippingCost == null ? EMPTY : 'Shipping only';
  return shippingCost == null ? 'Pick up only' : 'Pick up or shipping';
};

const formatSellerFeedback = (seller) =>
  seller?.rating == null ? EMPTY : `${seller.rating}% positive (${seller.ratingsCount ?? 0})`;

const KeyTile = ({ label, value }) => (
  <div className={styles.keyTile}>
    <span className={styles.keyLabel}>{label}</span>
    <span className={styles.keyValue}>{value || EMPTY}</span>
  </div>
);

const DetailRow = ({ label, value }) => (
  <div className={styles.detailRow}>
    <span className={styles.detailLabel}>{label}</span>
    <span className={styles.detailValue}>{value || EMPTY}</span>
  </div>
);

const isAuctionClosed = (listing) =>
  listing.status !== 'open' || new Date(listing.closesAt).getTime() <= Date.now();

const ComparisonCard = ({ listing, onPlaceBid, isCheckingAuth = false, isChecking = false }) => {
  const location = [listing.location?.suburb, listing.location?.city].filter(Boolean).join(', ');
  const meta = [
    formatListedAgo(listing.listedAt),
    `${listing.watchingCount ?? 0} watching`,
  ].filter(Boolean).join('  ·  ');
  const listingPath = `/listings/${encodeURIComponent(listing.id)}`;
  const auctionClosed = isAuctionClosed(listing);
  const bidDisabled = auctionClosed || isCheckingAuth || !onPlaceBid;

  return (
    <article className={styles.card} aria-labelledby={`compare-title-${listing.id}`}>
      <div className={styles.titleBlock}>
        <h2 id={`compare-title-${listing.id}`} className={styles.title}>{listing.title}</h2>
        <p className={styles.meta}>{meta}</p>
      </div>

      <section className={styles.keyDetails} aria-label="Key details">
        <h3 className={styles.keyHeading}>Key details</h3>
        <div className={styles.keyGrid}>
          <KeyTile label="Condition" value={listing.condition?.replace(' - ', ' – ')} />
          <KeyTile label="Location" value={location} />
          <KeyTile label="Pickup" value={listing.pickupAllowed ? 'Allowed' : 'Not allowed'} />
          <KeyTile label="Shipping" value={formatShipping(listing.shippingCost)} />
        </div>
      </section>

      <DetailRow label="Material" value={listing.material} />
      <DetailRow label="Dimensions (W x D x H)" value={listing.dimensions} />
      <DetailRow label="Pick up location" value={listing.location?.city} />
      <DetailRow label="Current bid" value={formatMoney(listing.currentBid)} />
      <DetailRow label="Buy now price" value={formatMoney(listing.buyNowPrice)} />
      <DetailRow label="Delivery / Pick up" value={formatDelivery(listing)} />
      <DetailRow label="Seller Feedback" value={formatSellerFeedback(listing.seller)} />

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={bidDisabled}
          title={auctionClosed ? 'This auction has closed' : undefined}
          onClick={() => onPlaceBid(listing)}
        >
          {isChecking ? 'Checking…' : 'Place a bid'}
        </button>
        {listing.buyNowPrice != null ? (
          <Link to={listingPath} className={styles.secondaryButton}>Buy Now</Link>
        ) : (
          <span
            className={`${styles.secondaryButton} ${styles.buttonDisabled}`}
            aria-disabled="true"
            title="Buy Now isn't available for this listing"
          >
            Buy Now
          </span>
        )}
      </div>
    </article>
  );
};

export default ComparisonCard;
