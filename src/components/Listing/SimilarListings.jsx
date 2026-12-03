
import { useEffect, useState } from 'react';
import ListingCard from '../ListingCard.jsx';
import styles from '../../styles/Listing/SimilarListings.module.css';

// sourceUrl (optional): any endpoint that returns an array of listings
// (e.g. /api/compare/similar?ids=a,b on the Comparisons page).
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

    // Fetch similar listings from Backend

    useEffect(() => {

        const controller = new AbortController();

        const fetchSimilarListings = async () => {

            try {

                setLoading(true);
                setError('');

                const response = await fetch(
                    endpoint,
                    {
                        signal: controller.signal
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        'Failed to load similar listings'
                    );
                }

                const data = await response.json();

                // Show listings with photos first

                data.sort((a, b) =>
                    Number(Boolean(b.photos?.length)) -
                    Number(Boolean(a.photos?.length))
                );

                if (!controller.signal.aborted) {
                    setListings(data);
                }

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

    return (
        <section className={styles.section}>

            {/* Section header */}

            <div className={styles.header}>

                <h2>Similar listings</h2>

                <button
                    type="button"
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

            {/* Loading state */}

            {loading && (
                <p>Loading similar listings...</p>
            )}

            {/* Error state */}

            {error && (
                <p role="alert">{error}</p>
            )}

            {/* Empty state */}

            {!loading && !error && listings.length === 0 && (
                <p>No similar listings found.</p>
            )}

            {/* Shared Listing Cards */}

            {!loading && !error && listings.length > 0 && (

                <div className={styles.carousel}>

                    {listings.map(item => (

                        <div
                            className={styles.cardWrapper}
                            key={item.id}
                        >

                            <ListingCard
                                listing={item}
                                isSelected={
                                    selectedIds.includes(item.id)
                                }
                                onCompare={onCompare}
                                showCompare={true}
                            />

                        </div>

                    ))}

                </div>

            )}

        </section>
    );
}

export default SimilarListings;
