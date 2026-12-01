

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import styles from './ListingPage.module.css';
import SimilarListings from '../components/SimilarListings.jsx';
import PhotoViewer from '../components/PhotoViewer.jsx';
import BidModal from '../components/BidModal.jsx';
import BidSuccessModal from '../components/BidSuccessModal.jsx';

const formatPrice = (price) =>
    price == null ? 'Unavailable' : `$${price.toFixed(2)}`;

function ListingPage() {
    const { id } = useParams();

    const [listing, setListing] = useState(null);
    const [selectedPhoto, setSelectedPhoto] = useState(0);
    const [isPhotoViewerOpen, setIsPhotoViewerOpen] = useState(false);
    const [isBidModalOpen, setIsBidModalOpen] = useState(false);
    const [bidResult, setBidResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchListing = async () => {
            try {
                setLoading(true);
                setError('');
                setSelectedPhoto(0);
                setIsPhotoViewerOpen(false);
                setIsBidModalOpen(false);
                setBidResult(null);

                const response = await fetch(
                    `/api/listings/${encodeURIComponent(id)}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error(
                        response.status === 404
                            ? 'Listing not found'
                            : 'Failed to load listing'
                    );
                }

                const data = await response.json();

                setListing(data);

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

        fetchListing();

        return () => controller.abort();
    }, [id]);

// Refresh listing while the bid modal is open

useEffect(() => {
    if (!isBidModalOpen) return;

    const controller = new AbortController();

    let isRefreshing = false;

    const refreshListing = async () => {

        if (isRefreshing) return;

        isRefreshing = true;

        try {
            const response = await fetch(
                `/api/listings/${encodeURIComponent(id)}`,
                {
                    signal: controller.signal,
                    cache: 'no-store'
                }
            );

            if (!response.ok) return;

            const data = await response.json();

            if (!controller.signal.aborted) {
                setListing(current =>
                    current?.id === id ? data : current
                );
            }

        } catch (err) {
            if (!controller.signal.aborted) {
                console.error(
                    'Failed to refresh listing',
                    err
                );
            }
        } finally {
            isRefreshing = false;
        }
    };

    const interval = setInterval(
        refreshListing,
        3000
    );

    return () => {
        clearInterval(interval);
        controller.abort();
    };

}, [id, isBidModalOpen]);

    if (loading) {
        return <p>Loading listing...</p>;
    }

    if (error || !listing) {
        return <p>{error || 'Listing not found'}</p>;
    }

    const photos = listing.photos || [];

const handlePlaceBid = async (bidData) => {

    const response = await fetch(
        `/api/listings/${encodeURIComponent(listing.id)}/bids`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify(bidData)
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || 'Failed to place bid'
        );
    }

    // Update listing with the latest data

    setListing(result.listing);

    // Close the bid modal

    setIsBidModalOpen(false);

    // Open the success modal

    setBidResult(result);
};

    return (
        <main className={styles.container}>

            <div className={styles.breadcrumb}>
                Home &gt; Marketplace &gt;{' '}
                {listing.categoryPath.join(' > ')}

                <span>
                    Listing #{listing.listingNumber}
                </span>
            </div>

            <div className={styles.mainLayout}>

                {/* Photo gallery */}

                <section className={styles.gallery}>

                    <div className={styles.mainPhoto}>

                        {photos.length > 0 ? (
                            <button
                                type="button"
                                className={styles.mainPhotoButton}
                                onClick={() => setIsPhotoViewerOpen(true)}
                                aria-label="View all photos"
                            >
                                <img
                                    src={photos[selectedPhoto]}
                                    alt={listing.title}
                                />

                                <span className={styles.photoCounter}>
                                    {selectedPhoto + 1} of {photos.length}
                                    {' · '}
                                    View all photos
                                </span>
                            </button>
                        ) : (
                            <p>No photos available</p>
                        )}

                    </div>

                    <div className={styles.thumbnails}>
                        {photos.map((photo, index) => (
                            <button
                                key={index}
                                type="button"
                                className={
                                    selectedPhoto === index
                                        ? styles.activeThumbnail
                                        : styles.thumbnail
                                }
                                onClick={() => setSelectedPhoto(index)}
                            >
                                <img
                                    src={photo}
                                    alt={`Photo ${index + 1}`}
                                />
                            </button>
                        ))}
                    </div>

                </section>

                {/* Listing information */}

                <section className={styles.listingPanel}>

                    <div className={styles.topActions}>

                        <button
                            className={styles.compareButton}
                            disabled
                        >
                            Compare
                        </button>

                        <button
                            className={styles.outlineButton}
                            disabled
                        >
                            Add to watchlist
                        </button>

                    </div>

                    <h1>{listing.title}</h1>

                    <p className={styles.muted}>
                        {listing.watchingCount} watching
                    </p>

                    {/* Current bid */}

                    <div className={styles.card}>

                        <div className={styles.bidHeading}>

                            <h3>Current bid</h3>

                            <span className={styles.reserve}>
                                {listing.reserveMet
                                    ? 'Reserve met'
                                    : 'Reserve not met'}
                            </span>

                        </div>

                        <h2>
                            {formatPrice(listing.currentBid)}
                        </h2>

                        <p className={styles.muted}>
                            {listing.bidCount} bids
                        </p>

                        {/* Open Bid Modal */}

                        <button
                            type="button"
                            className={styles.outlineButton}
                            onClick={() => setIsBidModalOpen(true)}
                        >
                            Place bid
                        </button>

                        {listing.acceptsOffers && (
                            <>
                                <p className={styles.smallText}>
                                    The seller is open to offers
                                    on this listing.
                                </p>

                                <button
                                    className={styles.outlineButton}
                                    disabled
                                >
                                    Make an offer
                                </button>
                            </>
                        )}

                    </div>

                    {/* Buy Now */}

                    <div className={styles.card}>

                        <h3>Buy Now</h3>

                        <h2>
                            {formatPrice(listing.buyNowPrice)}
                        </h2>

                        <p className={styles.smallText}>

                            {listing.pickupAllowed
                                ? `Pick up free from ${
                                    listing.location.suburb ||
                                    listing.location.city
                                }. `
                                : ''}

                            {listing.shippingCost != null
                                ? `Shipping ${formatPrice(
                                    listing.shippingCost
                                )}`
                                : 'Shipping unavailable'}

                        </p>

                        <button
                            className={styles.primaryButton}
                            disabled
                        >
                            Buy Now
                        </button>

                    </div>

                    {/* Seller information */}

                    <div className={styles.card}>

                        <div className={styles.seller}>

                            <div className={styles.avatar}>
                                {listing.seller.name
                                    .slice(0, 2)
                                    .toUpperCase()}
                            </div>

                            <div>

                                <strong>
                                    {listing.seller.name}
                                </strong>

                                <p className={styles.muted}>
                                    {listing.seller.rating}% positive
                                    {' · '}
                                    {listing.seller.ratingsCount} ratings
                                </p>

                            </div>

                        </div>

                        {listing.seller.verified && (
                            <p className={styles.verified}>
                                ✓ Address and phone verified
                            </p>
                        )}

                        <p className={styles.muted}>

                            Member since{' '}

                            {new Date(
                                listing.seller.memberSince
                            ).getFullYear()}

                            {' · '}
                            {listing.location.city}

                        </p>

                    </div>

                </section>

            </div>

            {/* Key details */}

            <section className={styles.keyDetails}>

                <div>
                    <small>Condition</small>
                    <strong>{listing.condition}</strong>
                </div>

                <div>
                    <small>Location</small>
                    <strong>
                        {listing.location.suburb ||
                            listing.location.city}
                    </strong>
                </div>

                <div>
                    <small>Pickup</small>
                    <strong>
                        {listing.pickupAllowed
                            ? 'Allowed'
                            : 'Unavailable'}
                    </strong>
                </div>

                <div>
                    <small>Shipping</small>
                    <strong>
                        {formatPrice(listing.shippingCost)}
                    </strong>
                </div>

            </section>

            {/* Expandable details */}

            <section className={styles.details}>

                <details open>
                    <summary>Description</summary>
                    <p>{listing.description}</p>
                </details>

                <details>
                    <summary>Item details</summary>
                    <p>Colour: {listing.colour}</p>
                    <p>Material: {listing.material}</p>
                    <p>Size: {listing.size}</p>
                    <p>Dimensions: {listing.dimensions}</p>
                </details>

                <details>
                    <summary>Seller information</summary>
                    <p>{listing.seller.name}</p>
                    <p>{listing.seller.rating}% positive</p>
                </details>

                <details>

                    <summary>Shipping & pickup</summary>

                    <p>
                        Shipping: {formatPrice(listing.shippingCost)}
                    </p>

                    <p>
                        Pickup: {listing.pickupAllowed
                            ? 'Free'
                            : 'Unavailable'}
                    </p>

                </details>

                <details>
                    <summary>Questions & answers</summary>
                    <p>No questions available yet.</p>
                </details>

            </section>

{import.meta.env.DEV && (
    <button
        type="button"
        className={styles.outlineButton}
        onClick={() => {
            const amount = Math.round(
                (listing.currentBid + 1) * 100
            ) / 100;

            setBidResult({
                preview: true,
                listing: listing,
                viewerStatus: 'leading',
                bid: {
                    amount: amount,
                    delivery: 'pickup',
                    shippingCost: 0,
                    total: amount
                }
            });
        }}
    >
        Preview Bid Success Modal
    </button>
)}

            {/* Similar listings */}

            <SimilarListings listingId={listing.id} />

            {/* Photo Viewer */}

            {isPhotoViewerOpen && (
                <PhotoViewer
                    key={listing.id}
                    photos={photos}
                    initialIndex={selectedPhoto}
                    title={listing.title}
                    onClose={() => setIsPhotoViewerOpen(false)}
                />
            )}

            {/* Place a Bid Modal */}

            {isBidModalOpen && (
    <BidModal
        key={listing.id}
        listing={listing}
        onClose={() => setIsBidModalOpen(false)}
        onSubmit={handlePlaceBid}
    />
)}
{bidResult && (
    <BidSuccessModal
        result={bidResult}
        onClose={() => setBidResult(null)}
    />
)}
        </main>
    );
}

export default ListingPage;
