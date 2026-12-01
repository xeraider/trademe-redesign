
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './SimilarListings.module.css';

// sourceUrl (optional): any endpoint that returns an array of listings.
// Defaults to the similar listings for `listingId`.
function SimilarListings({
    listingId,
    sourceUrl,
    selectedIds = [],
    onCompare,
    onCompareSelected
}) {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const endpoint = sourceUrl
        ?? `/api/listings/${encodeURIComponent(listingId)}/similar`;

    useEffect(() => {
        const controller = new AbortController();

        const fetchSimilarListings = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    endpoint,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error('Failed to load similar listings');
                }

                const data = await response.json();

                // Show listings with photos first
                data.sort((a, b) =>
                    Number(Boolean(b.photos?.length)) -
                    Number(Boolean(a.photos?.length))
                );

                setListings(data);

            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchSimilarListings();

        return () => controller.abort();

    }, [endpoint]);

    const formatClosingTime = (closesAt) => {
        const difference = new Date(closesAt) - Date.now();

        if (difference <= 0) {
            return 'Auction closed';
        }

        const hours = Math.ceil(difference / 3600000);

        if (hours <= 24) {
            return `Closes in ${hours} hours`;
        }

        const days = Math.ceil(hours / 24);

        return `Closes in ${days} days`;
    };

    return (
        <section className={styles.section}>

            <div className={styles.header}>
                <h2>Similar listings</h2>

                <button
                    className={styles.compareLink}
                    onClick={onCompareSelected}
                    disabled={
                        !onCompareSelected ||
                        selectedIds.length < 2
                    }
                >
                    Compare selected
                </button>
            </div>

            {loading && <p>Loading similar listings...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && listings.length === 0 && (
                <p>No similar listings found.</p>
            )}

            {!loading && !error && (
                <div className={styles.carousel}>

                    {listings.map(item => (
                        <article
                            className={styles.card}
                            key={item.id}
                        >

                            <Link to={`/listings/${item.id}`}>

                                {item.photos?.length > 0 ? (
                                    <img
                                        className={styles.image}
                                        src={item.photos[0]}
                                        alt={item.title}
                                    />
                                ) : (
                                    <div className={styles.placeholder}>
                                        No photo available
                                    </div>
                                )}

                            </Link>

                            <h3>{item.title}</h3>

                            <p className={styles.price}>
                                Current bid ${item.currentBid.toFixed(2)}
                            </p>

                            <p className={styles.info}>
                                {item.condition}
                                {' · '}
                                {item.location.city}
                            </p>

                            <p className={styles.info}>
                                {item.pickupAllowed
                                    ? item.shippingCost == null
                                        ? 'Pickup only'
                                        : 'Pickup available'
                                    : 'Pickup unavailable'}
                            </p>

                            <p className={styles.closing}>
                                {item.status !== 'open'
                                    ? 'Auction closed'
                                    : formatClosingTime(item.closesAt)}
                            </p>

                            <div className={styles.actions}>

                                <Link
                                    className={styles.viewButton}
                                    to={`/listings/${item.id}`}
                                >
                                    View listing
                                </Link>

                                <button
                                    className={styles.compareButton}
                                    onClick={() => onCompare?.(item)}
                                    disabled={!onCompare}
                                >
                                    {selectedIds.includes(item.id)
                                        ? 'Selected'
                                        : 'Compare'}
                                </button>

                            </div>

                        </article>
                    ))}

                </div>
            )}

        </section>
    );
}

export default SimilarListings;
