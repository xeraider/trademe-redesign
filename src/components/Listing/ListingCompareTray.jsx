
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import useCompare from '../../hooks/useCompare.js';
import { comparisonsPath } from '../../services/Comparisons/compareApi.js';

import styles from '../../styles/Listing/ListingCompareTray.module.css';

// ==========================================
// Individual selected listing
// ==========================================

function CompareItem({ id, onRemove }) {

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {

        const controller = new AbortController();

        const fetchListing = async () => {

            try {

                setLoading(true);
                setError(false);

                const response = await fetch(
                    `/api/listings/${encodeURIComponent(id)}`,
                    {
                        signal: controller.signal,
                        credentials: 'same-origin'
                    }
                );

                if (!response.ok) {

                    throw new Error(
                        'Failed to load listing'
                    );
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

        <div
            className={styles.item}
            title={listing?.title || id}
        >

            {/* Remove selected listing */}

            <button
                type="button"
                className={styles.removeButton}
                aria-label={`Remove ${listing?.title || id}`}
                onClick={() => onRemove(id)}
            >

                <span
                    className={styles.removeIcon}
                    aria-hidden="true"
                >
                    &times;
                </span>

            </button>

            {/* Loading state */}

            {loading ? (

                <div className={styles.placeholder}>

                    <span className={styles.desktopText}>
                        Loading...
                    </span>

                    <span
                        className={styles.mobileText}
                        aria-hidden="true"
                    >
                        ...
                    </span>

                </div>

            ) : error ? (

                <div className={styles.placeholder}>

                    <span className={styles.desktopText}>
                        Listing unavailable
                    </span>

                    <span
                        className={styles.mobileText}
                        aria-hidden="true"
                    >
                        !
                    </span>

                </div>

            ) : (

                <>

                    {/* Listing image */}

                    {listing?.photos?.[0] ? (

                        <img
                            className={styles.image}
                            src={listing.photos[0]}
                            alt={listing.title}
                            draggable={false}
                        />

                    ) : (

                        <div className={styles.placeholder}>

                            <span className={styles.desktopText}>
                                No photo
                            </span>

                            <span
                                className={styles.mobileText}
                                aria-hidden="true"
                            >
                                —
                            </span>

                        </div>

                    )}

                    {/* Listing title */}

                    <span className={styles.itemTitle}>

                        {listing?.title}

                    </span>

                </>

            )}

        </div>
    );
}

// ==========================================
// Main Compare Tray
// ==========================================

function ListingCompareTray() {

    const {
        compareIds,
        removeCompare,
        clearCompare
    } = useCompare();

    const selectedCount = compareIds.length;

    const canCompare = selectedCount >= 2;

    // Hide tray when no listings are selected

    if (selectedCount === 0) {

        return null;
    }

    // Shared Compare button label

    const compareLabel = (

        <>

            <span className={styles.desktopText}>

                Compare ({selectedCount})

            </span>

            <span className={styles.mobileText}>

                Compare

            </span>

        </>
    );

    return (

        <>

            {/* Prevent tray from covering page content */}

            <div
                className={styles.spacer}
                aria-hidden="true"
            />

            <aside
                className={styles.tray}
                aria-label="Selected listings for comparison"
            >

                {/* Desktop header */}

                <div className={styles.header}>

                    <h3>Compare listings</h3>

                    <span role="status">

                        {selectedCount} of 3 selected

                    </span>

                </div>

                {/* Three listing slots */}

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
                                aria-label={`Empty comparison slot ${index + 1}`}
                            >

                                <span aria-hidden="true">
                                    +
                                </span>

                                <p>Item {index + 1}</p>

                            </div>

                        );
                    })}

                </div>

                {/* Compare Tray actions */}

                <div className={styles.actions}>

                    {/* Clear all selected listings */}

                    <button
                        type="button"
                        className={styles.clearButton}
                        aria-label="Clear all selected listings"
                        onClick={clearCompare}
                    >

                        <span className={styles.desktopText}>
                            Clear all
                        </span>

                        <span className={styles.mobileText}>
                            Clear
                        </span>

                    </button>

                    {/* Compare selected listings */}

                    {canCompare ? (

                        <Link
                            to={comparisonsPath(compareIds)}
                            className={styles.compareButton}
                            aria-label={`Compare ${selectedCount} selected listings`}
                        >

                            {compareLabel}

                        </Link>

                    ) : (

                        <button
                            type="button"
                            className={styles.compareButton}
                            aria-label="Compare: select at least two listings"
                            disabled
                        >

                            {compareLabel}

                        </button>

                    )}

                </div>

            </aside>

        </>
    );
}

export default ListingCompareTray;
