
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import ListingCard from '../components/ListingCard.jsx';
import ListingCompareTray from '../components/Listing/ListingCompareTray.jsx';
import useCompare from '../hooks/useCompare.js';

import styles from './Watchlist.module.css';

function Watchlist() {

    const navigate = useNavigate();

    const { compareIds, toggleCompare } = useCompare();

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [removeError, setRemoveError] = useState('');
    const [removingId, setRemovingId] = useState(null);
    const [retry, setRetry] = useState(0);

    // Fetch saved listings

    useEffect(() => {

        const controller = new AbortController();

        const fetchWatchlist = async () => {

            try {

                const response = await fetch(
                    '/api/listings/watchlist',
                    {
                        credentials: 'same-origin',
                        cache: 'no-store',
                        signal: controller.signal
                    }
                );

                if (controller.signal.aborted) return;

                if (response.status === 401) {

                    navigate('/login', {
                        replace: true,
                        state: {
                            returnTo: '/watchlist'
                        }
                    });

                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        data.error ||
                        'Unable to load watchlist'
                    );
                }

                if (!controller.signal.aborted) {
                    setListings(data.listings || []);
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

        fetchWatchlist();

        return () => controller.abort();

    }, [navigate, retry]);

    // Remove saved listing

    const handleRemove = async (listingId) => {

        if (removingId !== null) return;

        setRemovingId(listingId);
        setRemoveError('');

        try {

            const response = await fetch(
                `/api/listings/${encodeURIComponent(listingId)}/watchlist`,
                {
                    method: 'DELETE',
                    credentials: 'same-origin'
                }
            );

            if (response.status === 401) {

                navigate('/login', {
                    replace: true,
                    state: {
                        returnTo: '/watchlist'
                    }
                });

                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    'Unable to remove listing'
                );
            }

            setListings(current =>
                current.filter(
                    listing => listing.id !== listingId
                )
            );

        } catch (err) {

            setRemoveError(err.message);

        } finally {

            setRemovingId(null);
        }
    };

    // Compare listings

    const handleCompare = (listing) => {

        if (!listing?.id) return;

        const isSelected =
            compareIds.includes(listing.id);

        if (!isSelected && compareIds.length >= 3) {
            return;
        }

        toggleCompare(listing.id);
    };

    return (

        <main className={styles.container}>

            {/* Breadcrumb */}

            <nav
                className={styles.breadcrumb}
                aria-label="Breadcrumb"
            >
                <Link to="/">Home</Link>

                <span aria-hidden="true">›</span>

                <span aria-current="page">
                    Watchlist
                </span>
            </nav>

            {/* Page header */}

            <section className={styles.header}>

                <div>

                    <h1>My watchlist</h1>

                    <p>
                        Keep track of the items you're interested in.
                    </p>

                </div>

                <Link
                    to="/listings"
                    className={styles.browseButton}
                >
                    Browse listings
                </Link>

            </section>

            {/* Loading state */}

            {loading && (

                <div
                    className={styles.state}
                    role="status"
                >
                    <p>Loading your watchlist...</p>
                </div>

            )}

            {/* Error state */}

            {!loading && error && (

                <div className={styles.state}>

                    <h2>Unable to load watchlist</h2>

                    <p role="alert">{error}</p>

                    <button
                        type="button"
                        className={styles.primaryButton}
                        onClick={() => {
                            setError('');
                            setLoading(true);
                            setRetry(value => value + 1);
                        }}
                    >
                        Try again
                    </button>

                </div>

            )}

            {removeError && (

                <p
                    className={styles.error}
                    role="alert"
                >
                    {removeError}
                </p>

            )}

            {/* Empty state */}

            {!loading && !error && listings.length === 0 && (

                <section className={styles.emptyState}>

                    <div
                        className={styles.emptyIcon}
                        aria-hidden="true"
                    >
                        ♡
                    </div>

                    <h2>Your watchlist is empty</h2>

                    <p>
                        Add items to your watchlist to keep
                        track of them in one place.
                    </p>

                    <Link
                        to="/listings"
                        className={styles.primaryButton}
                    >
                        Explore listings
                    </Link>

                </section>

            )}

            {/* Saved listings */}

            {!loading && !error && listings.length > 0 && (

                <>

                    <p
                        className={styles.resultsCount}
                        role="status"
                    >
                        {listings.length}{' '}
                        {listings.length === 1
                            ? 'saved listing'
                            : 'saved listings'}
                    </p>

                    <section
                        className={styles.grid}
                        aria-label="Saved listings"
                    >

                        {listings.map(listing => {

                            const isSelected =
                                compareIds.includes(listing.id);

                            const canCompare =
                                isSelected ||
                                compareIds.length < 3;

                            return (

                                <article
                                    key={listing.id}
                                    className={styles.cardWrapper}
                                >

                                    <ListingCard
                                        listing={listing}
                                        isSelected={isSelected}
                                        showCompare={true}
                                        showViewListing={false}
                                        onCompare={
                                            canCompare
                                                ? () => handleCompare(listing)
                                                : undefined
                                        }
                                    />

                                    <div className={styles.cardActions}>

                                        <Link
                                            to={`/listings/${encodeURIComponent(listing.id)}`}
                                            className={styles.viewButton}
                                        >
                                            View listing
                                        </Link>

                                        <button
                                            type="button"
                                            className={styles.removeButton}
                                            disabled={removingId !== null}
                                            aria-label={`Remove ${listing.title} from watchlist`}
                                            onClick={() =>
                                                handleRemove(listing.id)
                                            }
                                        >

                                            <span aria-hidden="true">
                                                ×
                                            </span>

                                            {removingId === listing.id
                                                ? 'Removing...'
                                                : 'Remove'}

                                        </button>

                                    </div>

                                </article>
                            );
                        })}

                    </section>

                </>

            )}

            {!loading && !error && <ListingCompareTray />}

        </main>
    );
}

export default Watchlist;
