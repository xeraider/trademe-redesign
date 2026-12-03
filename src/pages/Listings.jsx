
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import ListingCard from '../components/ListingCard.jsx';
import ListingCompareTray from '../components/Listing/ListingCompareTray.jsx';

import useCompare from '../hooks/useCompare.js';

import styles from './GeneralListings.module.css';

const toCategorySlug = (category) =>
    category
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

const categoryLabels = {
    'home-and-living': 'Home and living',
    gaming: 'Gaming',
    'antiques-and-collectables': 'Antiques & collectables',
    books: 'Books',
    crafts: 'Crafts'
};

function Listings() {

    const [searchParams, setSearchParams] = useSearchParams();

    const [listings, setListings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [sortBy, setSortBy] = useState('newest');

    const search = searchParams.get('q') ?? '';
    const category = searchParams.get('category')?.trim().toLowerCase() ?? '';
    const categoryFilter = categoryLabels[category] ? category : '';
    const categoryLabel = categoryLabels[categoryFilter];

    const updateSearch = (value) => {
        const nextParams = new URLSearchParams(searchParams);
        if (value.trim()) {
            nextParams.set('q', value);
        } else {
            nextParams.delete('q');
        }
        setSearchParams(nextParams, { replace: true });
    };

    const clearFilters = () => setSearchParams({}, { replace: true });

    const { compareIds, toggleCompare } = useCompare();

    // Fetch all listings from Backend

    useEffect(() => {

        const controller = new AbortController();

        const fetchListings = async () => {

            try {

                const response = await fetch(
                    '/api/listings',
                    {
                        signal: controller.signal,
                        cache: 'no-store',
                        credentials: 'same-origin'
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        'Failed to load listings'
                    );
                }

                const data = await response.json();

                if (!Array.isArray(data.listings)) {
                    throw new Error(
                        'Invalid listings response'
                    );
                }

                if (!controller.signal.aborted) {
                    setListings(data.listings);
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

        fetchListings();

        return () => controller.abort();

    }, []);

    // Search listings

    const searchTerm = search.trim().toLowerCase();

    const filteredListings = listings.filter(listing => {

        const searchableText = [
            listing.title,
            listing.description,
            listing.condition,
            listing.colour,
            listing.material,
            listing.location?.city,
            listing.location?.suburb,
            ...(listing.categoryPath || [])
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);
        const matchesCategory = !categoryFilter || listing.categoryPath?.some(
            pathSegment => toCategorySlug(pathSegment) === categoryFilter
        );

        return matchesSearch && matchesCategory;
    });

    // Sort listings

    const sortedListings = [...filteredListings].sort(
        (a, b) => {

            switch (sortBy) {

                case 'price-low':

                    return (
                        (a.currentBid ?? Infinity) -
                        (b.currentBid ?? Infinity)
                    );

                case 'price-high':

                    return (
                        (b.currentBid ?? -Infinity) -
                        (a.currentBid ?? -Infinity)
                    );

                case 'newest':

                default:

                    return (
                        new Date(b.listedAt).getTime() -
                        new Date(a.listedAt).getTime()
                    );
            }
        }
    );

    // Shared Compare functionality

    const handleCompare = (listing) => {

        if (!listing?.id) return;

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
                    All listings
                </span>

            </nav>

            {/* Page heading */}

            <header className={styles.heading}>

                <h1>All listings</h1>

                <p>
                    Discover items and find your next great deal.
                </p>

            </header>

            {/* Search and sorting */}

            <section
                className={styles.toolbar}
                aria-label="Listing filters"
            >

                <div className={styles.searchGroup}>

                    <label htmlFor="listing-search">
                        Search listings
                    </label>

                    <input
                        id="listing-search"
                        type="search"
                        placeholder="Search for furniture and more"
                        value={search}
                        onChange={event =>
                            updateSearch(event.target.value)
                        }
                        className={styles.searchInput}
                    />

                </div>

                <div className={styles.sortGroup}>

                    <label htmlFor="listing-sort">
                        Sort by
                    </label>

                    <select
                        id="listing-sort"
                        value={sortBy}
                        onChange={event =>
                            setSortBy(event.target.value)
                        }
                        className={styles.sortSelect}
                    >

                        <option value="newest">
                            Newest listings
                        </option>

                        <option value="price-low">
                            Lowest current bid
                        </option>

                        <option value="price-high">
                            Highest current bid
                        </option>

                    </select>

                </div>

            </section>

            {/* Loading state */}

            {loading && (

                <p
                    className={styles.message}
                    role="status"
                >
                    Loading listings...
                </p>

            )}

            {/* Error state */}

            {error && (

                <p
                    className={styles.error}
                    role="alert"
                >
                    {error}
                </p>

            )}

            {/* Listing results */}

            {!loading && !error && (

                <>

                    <div className={styles.resultsHeader}>

                        <p
                            className={styles.resultCount}
                            role="status"
                        >
                            {sortedListings.length}
                            {' '}
                            {sortedListings.length === 1
                                ? 'listing'
                                : 'listings'} found
                        </p>

                        {categoryFilter && (
                            <p className={styles.resultCount}>
                                Category: {categoryLabel}
                            </p>
                        )}

                        {(search || categoryFilter) && (

                            <button
                                type="button"
                                className={styles.clearSearch}
                                onClick={clearFilters}
                            >
                                Clear filters
                            </button>

                        )}

                    </div>

                    {/* Compare limit */}

                    {compareIds.length === 3 && (

                        <p
                            className={styles.compareNotice}
                            role="status"
                        >
                            You can compare up to 3 listings.
                            Remove an item to select another.
                        </p>

                    )}

                    {/* Empty results */}

                    {sortedListings.length === 0 ? (

                        <div className={styles.emptyState}>

                            <h2>No listings found</h2>

                            <p>
                                Try searching for something else.
                            </p>

                            <button
                                type="button"
                                className={styles.resetButton}
                                onClick={clearFilters}
                            >
                                Show all listings
                            </button>

                        </div>

                    ) : (

                        <section
                            className={styles.grid}
                            aria-label="Available listings"
                        >

                            {sortedListings.map(listing => {

                                const isSelected =
                                    compareIds.includes(listing.id);

                                const canCompare =
                                    isSelected ||
                                    compareIds.length < 3;

                                return (

                                    <div
                                        key={listing.id}
                                        className={styles.cardWrapper}
                                    >

                                        <ListingCard
                                            listing={listing}
                                            isSelected={isSelected}
                                            onCompare={
                                                canCompare
                                                    ? handleCompare
                                                    : undefined
                                            }
                                            showCompare={true}
                                        />

                                    </div>

                                );
                            })}

                        </section>

                    )}

                </>

            )}

            {/* Shared Compare Tray */}

            <ListingCompareTray />

        </main>
    );
}

export default Listings;
