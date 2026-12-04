
import { Link } from 'react-router-dom';
import styles from '../styles/Listing/ListingCard.module.css';

const formatPrice = (price) =>
    price == null
        ? 'Unavailable'
        : `$${Number(price).toFixed(2)}`;

function formatClosingTime(closesAt, status) {

    if (status === 'sold') {
        return 'Sold';
    }

    if (status === 'closed') {
        return 'Auction closed';
    }

    const remaining =
        new Date(closesAt).getTime() - Date.now();

    if (!Number.isFinite(remaining)) {
        return 'Closing time unavailable';
    }

    if (remaining <= 0) {
        return 'Auction closed';
    }

    const days = Math.floor(
        remaining / 86400000
    );

    const hours = Math.floor(
        (remaining % 86400000) / 3600000
    );

    const minutes = Math.floor(
        (remaining % 3600000) / 60000
    );

    if (days > 0) {
        return `Closes in ${days}d ${hours}h`;
    }

    if (hours > 0) {
        return `Closes in ${hours}h ${minutes}m`;
    }

    return `Closes in ${Math.max(1, minutes)}m`;
}

function ListingCard({
    listing,
    isSelected = false,
    onCompare,
    showCompare = true,
    showViewListing = true
}) {

    const photo = listing.photos?.[0];

    const location =
        listing.location?.city ||
        listing.location?.suburb ||
        'Location unavailable';

    const closingTime = formatClosingTime(
        listing.closesAt,
        listing.status
    );

    const listingUrl =
        `/listings/${encodeURIComponent(listing.id)}`;

    return (
        <article className={styles.card}>

            {/* Link to Listing Details Page */}

            <Link
                to={listingUrl}
                className={styles.link}
            >

                {/* Product photo */}

                <div className={styles.imageContainer}>

                    {photo ? (
                        <img
                            src={photo}
                            alt={listing.title}
                            className={styles.image}
                            loading="lazy"
                        />
                    ) : (
                        <div className={styles.placeholder}>
                            No photo available
                        </div>
                    )}

                </div>

                {/* Product information */}

                <div className={styles.content}>

                    <span className={styles.priceLabel}>
                        Current bid
                    </span>

                    <strong className={styles.price}>
                        {formatPrice(listing.currentBid)}
                    </strong>

                    <h3 className={styles.title}>
                        {listing.title}
                    </h3>

                    {listing.condition && (
                        <p className={styles.condition}>
                            {listing.condition}
                        </p>
                    )}

                    <p className={styles.location}>
                        {location}
                    </p>

                    <p className={styles.delivery}>
                        {listing.pickupAllowed
                            ? 'Pickup available'
                            : listing.shippingCost != null
                                ? `Shipping ${formatPrice(
                                    listing.shippingCost
                                )}`
                                : 'Delivery unavailable'}
                    </p>

                    <p className={styles.closingTime}>
                        {closingTime}
                    </p>

                </div>

            </Link>

            {/* Listing actions */}

            {(showCompare || showViewListing) && (

                <div className={styles.actions}>

                    {/* Compare button */}

                    {showCompare && (

                        <button
                            type="button"
                            className={
                                isSelected
                                    ? styles.selectedButton
                                    : styles.compareButton
                            }
                            aria-label={`Compare ${listing.title}`}
                            aria-pressed={isSelected}
                            disabled={!onCompare}
                            onClick={() => onCompare(listing)}
                        >
                            {isSelected
                                ? '✓ Selected'
                                : 'Compare'}
                        </button>

                    )}

                    {/* View listing button */}

                    {showViewListing && (

                        <Link
                            to={listingUrl}
                            className={styles.viewListingButton}
                            aria-label={`View listing: ${listing.title}`}
                        >
                            View listing
                        </Link>

                    )}

                </div>

            )}

        </article>
    );
}

export default ListingCard;
