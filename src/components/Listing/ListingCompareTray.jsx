
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import useCompare from '../../hooks/useCompare.js';
import { comparisonsPath } from '../../services/Comparisons/compareApi.js';

import styles from '../../styles/Listing/ListingCompareTray.module.css';

// Individual selected listing

function CompareItem({ id, onRemove }) {

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {

        const controller = new AbortController();

        const fetchListing = async () => {

            try {

                const response = await fetch(
                    `/api/listings/${encodeURIComponent(id)}`,
                    {
                        signal: controller.signal,
                        credentials: 'same-origin'
                    }
                );

                if (!response.ok) {
                    throw new Error('Failed to load listing');
                }

                const data = await response.json();

                if (!controller.signal.aborted) {
                    setListing(data);
                }

            } catch {

                if (!controller.signal.aborted) {
                    setError(true);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchListing();

        return () => controller.abort();

    }, [id]);

    return (
        <div className={styles.item}>

            <button
                type="button"
                className={styles.removeButton}
                aria-label={`Remove ${listing?.title || id}`}
                onClick={() => onRemove(id)}
            >
                ×
            </button>

            {loading ? (

                <p>Loading...</p>

            ) : error ? (

                <p>Listing unavailable</p>

            ) : (

                <>
                    {listing?.photos?.[0] ? (

                        <img
                            className={styles.image}
                            src={listing.photos[0]}
                            alt={listing.title}
                        />

                    ) : (

                        <div className={styles.placeholder}>
                            No photo
                        </div>

                    )}

                    <span className={styles.itemTitle}>
                        {listing?.title}
                    </span>
                </>

            )}

        </div>
    );
}

// Main Compare Tray

function ListingCompareTray() {

    const {
        compareIds,
        removeCompare,
        clearCompare
    } = useCompare();

    if (compareIds.length === 0) {
        return null;
    }

    return (
        <>
            <div
                className={styles.spacer}
                aria-hidden="true"
            />

            <aside
                className={styles.tray}
                aria-label="Selected listings for comparison"
            >

                <div className={styles.header}>

                    <h3>Compare listings</h3>

                    <span role="status">
                        {compareIds.length} of 3 selected
                    </span>

                </div>

                <div className={styles.items}>

                    {[0, 1, 2].map(index => {

                        const id = compareIds[index];

                        return id ? (

                            <CompareItem
                                key={id}
                                id={id}
                                onRemove={removeCompare}
                            />

                        ) : (

                            <div
                                key={`empty-${index}`}
                                className={styles.emptyItem}
                            >
                                <span>+</span>
                                <p>Item {index + 1}</p>
                            </div>

                        );
                    })}

                </div>

                <div className={styles.actions}>

                    <button
                        type="button"
                        className={styles.clearButton}
                        onClick={clearCompare}
                    >
                        Clear all
                    </button>

                    {compareIds.length >= 2 ? (

                        <Link
                            to={comparisonsPath(compareIds)}
                            className={styles.compareButton}
                        >
                            Compare ({compareIds.length})
                        </Link>

                    ) : (

                        <button
                            type="button"
                            className={styles.compareButton}
                            disabled
                        >
                            Compare ({compareIds.length})
                        </button>

                    )}

                </div>

            </aside>
        </>
    );
}

export default ListingCompareTray;
