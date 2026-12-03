
import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import styles from './ListingPage.module.css';

import SimilarListings from '../components/SimilarListings.jsx';
import PhotoViewer from '../components/PhotoViewer.jsx';
import BidModal from '../components/BidModal.jsx';
import BidSuccessModal from '../components/BidSuccessModal.jsx';
import BuyNowModal from '../components/BuyNowModal.jsx';
import PurchaseResultModal from '../components/PurchaseResultModal.jsx';
import MakeOfferModal from '../components/MakeOfferModal.jsx';
import OfferSubmittedModal from '../components/OfferSubmittedModal.jsx';
import AuctionCountdown from '../components/AuctionCountdown.jsx';
import AuctionStatus from '../components/AuctionStatus.jsx';
import ListingCompareTray from '../components/Listing/ListingCompareTray.jsx';

import useCompare from '../hooks/useCompare.js';
import { comparisonsPath } from '../services/Comparisons/compareApi.js';

const formatPrice = (price) =>
    price == null ? 'Unavailable' : `$${price.toFixed(2)}`;

function ListingPage() {
    const { id } = useParams();

    return <ListingDetails key={id} id={id} />;
}

function ListingDetails({ id }) {

    const navigate = useNavigate();

    // Shared Compare Context

    const { compareIds, toggleCompare } = useCompare();

    // Listing states

    const [listing, setListing] = useState(null);
    const [selectedPhoto, setSelectedPhoto] = useState(0);

    // Modal states

    const [isPhotoViewerOpen, setIsPhotoViewerOpen] = useState(false);
    const [isBidModalOpen, setIsBidModalOpen] = useState(false);
    const [isBuyNowModalOpen, setIsBuyNowModalOpen] = useState(false);
    const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);

    // Result states

    const [bidResult, setBidResult] = useState(null);
    const [purchaseResult, setPurchaseResult] = useState(null);
    const [offerResult, setOfferResult] = useState(null);
    const [pendingOffer, setPendingOffer] = useState(null);

    // Loading and error states

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Authentication states

    const [isCheckingAuth, setIsCheckingAuth] = useState(false);
    const [authError, setAuthError] = useState('');

    const authCheckRef = useRef(null);

    // Mobile gallery swipe

    const galleryTouchStart = useRef(null);
    const suppressGalleryClickUntil = useRef(0);

    // Watchlist state

    const [isUpdatingWatchlist, setIsUpdatingWatchlist] =
        useState(false);

    // Auction countdown

    const [now, setNow] = useState(() => Date.now());

    // Prevent outdated GET requests

    const requestState = useRef({
        submitting: false,
        version: 0
    });

    // Cancel authentication check when leaving page

    useEffect(() => {
        return () => {
            authCheckRef.current?.abort();
        };
    }, []);

    // Update countdown every second

    useEffect(() => {
        const interval = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // ==========================================
    // Fetch listing details
    // ==========================================

    useEffect(() => {

        const controller = new AbortController();

        const fetchListing = async () => {

            try {
                setLoading(true);
                setError('');
                setSelectedPhoto(0);

                setIsPhotoViewerOpen(false);
                setIsBidModalOpen(false);
                setIsBuyNowModalOpen(false);
                setIsOfferModalOpen(false);

                setBidResult(null);
                setPurchaseResult(null);
                setOfferResult(null);
                setPendingOffer(null);

                const response = await fetch(
                    `/api/listings/${encodeURIComponent(id)}`,
                    {
                        signal: controller.signal,
                        cache: 'no-store',
                        credentials: 'same-origin'
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        response.status === 404
                            ? 'Listing not found'
                            : 'Failed to load listing'
                    );
                }

                const data = await response.json();

                if (!controller.signal.aborted) {

                    setListing(data);

                    setPendingOffer(
                        data.pendingOffer ?? null
                    );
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

        fetchListing();

        return () => controller.abort();

    }, [id]);

    // ==========================================
    // Automatically refresh listing data
    // ==========================================

    useEffect(() => {

        if (loading || error) return;

        const controller = new AbortController();

        let isRefreshing = false;

        const refreshListing = async () => {

            if (
                isRefreshing ||
                requestState.current.submitting
            ) {
                return;
            }

            isRefreshing = true;

            const requestVersion =
                requestState.current.version;

            try {

                const response = await fetch(
                    `/api/listings/${encodeURIComponent(id)}`,
                    {
                        signal: controller.signal,
                        cache: 'no-store',
                        credentials: 'same-origin'
                    }
                );

                if (!response.ok) return;

                const data = await response.json();

                if (
                    !controller.signal.aborted &&
                    !requestState.current.submitting &&
                    requestVersion === requestState.current.version
                ) {

                    setListing(current =>
                        current?.id === id
                            ? data
                            : current
                    );

                    setPendingOffer(
                        data.pendingOffer ?? null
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

        // Refresh every 3 seconds while bidding.
        // Otherwise refresh every 5 seconds.

        const interval = setInterval(
            refreshListing,
            isBidModalOpen ? 3000 : 5000
        );

        return () => {
            clearInterval(interval);
            controller.abort();
        };

    }, [id, isBidModalOpen, loading, error]);

    // Loading and error states

    if (loading) {
        return <p>Loading listing...</p>;
    }

    if (error || !listing) {
        return <p>{error || 'Listing not found'}</p>;
    }

    const photos = listing.photos || [];

    // ==========================================
    // Mobile Gallery Swipe
    // ==========================================

    const handleGalleryTouchStart = (event) => {

        if (event.touches.length !== 1) {

            galleryTouchStart.current = null;

            suppressGalleryClickUntil.current =
                Date.now() + 500;

            return;
        }

        suppressGalleryClickUntil.current = 0;

        galleryTouchStart.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY
        };
    };

    const handleGalleryTouchMove = (event) => {

        if (event.touches.length > 1) {

            galleryTouchStart.current = null;

            suppressGalleryClickUntil.current =
                Date.now() + 500;
        }
    };

    const handleGalleryTouchEnd = (event) => {

        const start = galleryTouchStart.current;

        galleryTouchStart.current = null;

        if (!start || photos.length < 2) return;

        const touch = event.changedTouches[0];

        if (!touch) return;

        const deltaX = touch.clientX - start.x;
        const deltaY = touch.clientY - start.y;

        // Ignore short movements and vertical scrolling

        if (
            Math.abs(deltaX) < 50 ||
            Math.abs(deltaX) <= Math.abs(deltaY)
        ) {
            return;
        }

        // Prevent accidental Photo Viewer opening

        suppressGalleryClickUntil.current =
            Date.now() + 500;

        setSelectedPhoto(index =>
            (
                index +
                (deltaX < 0 ? 1 : -1) +
                photos.length
            ) % photos.length
        );
    };

    const handleGalleryTouchCancel = () => {

        galleryTouchStart.current = null;

        suppressGalleryClickUntil.current =
            Date.now() + 500;
    };

    const handleGalleryClick = (event) => {

        // Preserve keyboard activation

        if (
            event.detail !== 0 &&
            Date.now() < suppressGalleryClickUntil.current
        ) {
            return;
        }

        setIsPhotoViewerOpen(true);
    };

    // ==========================================
    // Auction status
    // ==========================================

    const auctionClosed =
        listing.status !== 'open' ||
        new Date(listing.closesAt).getTime() <= now;

    const closingSoon =
        !auctionClosed &&
        new Date(listing.closesAt).getTime() - now <= 3600000;

    // ==========================================
    // Compare functionality
    // ==========================================

    const isCompared =
        compareIds.includes(listing.id);

    const compareLimitReached =
        compareIds.length >= 3;

    const handleCompare = (item) => {

        if (!item?.id) return;

        toggleCompare(item.id);
    };

    const handleCompareSelected = () => {

        if (compareIds.length < 2) return;

        navigate(comparisonsPath(compareIds));
    };

    // ==========================================
    // Authentication functionality
    // ==========================================

    const redirectToLogin = () => {

        navigate('/login', {
            state: {
                returnTo: `/listings/${encodeURIComponent(id)}`
            }
        });
    };

    const requireAuthentication = async (onAuthenticated) => {

        if (authCheckRef.current) return;

        if (
            listing.status !== 'open' ||
            new Date(listing.closesAt).getTime() <= Date.now()
        ) {
            return;
        }

        const controller = new AbortController();

        authCheckRef.current = controller;

        setIsCheckingAuth(true);
        setAuthError('');

        try {

            const response = await fetch(
                '/api/auth/me',
                {
                    method: 'GET',
                    credentials: 'same-origin',
                    cache: 'no-store',
                    signal: controller.signal
                }
            );

            if (controller.signal.aborted) return;

            if (response.status === 401) {
                redirectToLogin();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    'Unable to verify your login. Please try again.'
                );
            }

            const data = await response.json();

            if (controller.signal.aborted) return;

            if (!data.user?.id) {
                throw new Error(
                    'Unable to verify your account.'
                );
            }

            onAuthenticated();

        } catch (err) {

            if (!controller.signal.aborted) {

                setAuthError(
                    err.message ||
                    'Unable to verify your login'
                );
            }

        } finally {

            authCheckRef.current = null;

            if (!controller.signal.aborted) {
                setIsCheckingAuth(false);
            }
        }
    };

    // Authenticated modal actions

    const openBidModal = () => {
        requireAuthentication(() => {
            setIsBidModalOpen(true);
        });
    };

    const openBuyNowModal = () => {
        requireAuthentication(() => {
            setIsBuyNowModalOpen(true);
        });
    };

    const openOfferModal = () => {
        requireAuthentication(() => {
            setIsOfferModalOpen(true);
        });
    };

    // ==========================================
    // Shared Listing API actions
    // ==========================================

    const postListingAction = async (
        action,
        data,
        method = 'POST'
    ) => {

        if (requestState.current.submitting) {

            throw new Error(
                'Another request is already in progress'
            );
        }

        requestState.current.submitting = true;
        requestState.current.version += 1;

        try {

            const response = await fetch(
                `/api/listings/${encodeURIComponent(listing.id)}/${action}`,
                {
                    method,

                    headers: data !== undefined
                        ? {
                            'Content-Type': 'application/json'
                        }
                        : undefined,

                    credentials: 'same-origin',

                    body: data !== undefined
                        ? JSON.stringify(data)
                        : undefined
                }
            );

            // Session expired or user not logged in

            if (response.status === 401) {

                setIsBidModalOpen(false);
                setIsBuyNowModalOpen(false);
                setIsOfferModalOpen(false);

                redirectToLogin();

                throw new Error(
                    'Please log in to continue'
                );
            }

            const result = await response.json();

            return {
                response,
                result
            };

        } finally {

            requestState.current.submitting = false;
            requestState.current.version += 1;
        }
    };

    // ==========================================
    // Watchlist functionality
    // ==========================================

    const isWatching = Boolean(listing.isWatching);

    const handleWatchlist = async () => {

        if (
            isUpdatingWatchlist ||
            requestState.current.submitting
        ) {
            return;
        }

        setIsUpdatingWatchlist(true);
        setAuthError('');

        try {

            const method = isWatching
                ? 'DELETE'
                : 'PUT';

            const { response, result } =
                await postListingAction(
                    'watchlist',
                    undefined,
                    method
                );

            if (!response.ok) {

                throw new Error(
                    result.message ||
                    result.error ||
                    'Unable to update watchlist'
                );
            }

            setListing(current => ({
                ...current,
                isWatching: result.isWatching,
                watchingCount: result.watchingCount
            }));

        } catch (err) {

            setAuthError(
                err.message ||
                'Unable to update watchlist'
            );

        } finally {

            setIsUpdatingWatchlist(false);
        }
    };

    // ==========================================
    // Place Bid
    // ==========================================

    const handlePlaceBid = async (bidData) => {

        const { response, result } =
            await postListingAction('bids', bidData);

        if (!response.ok) {

            throw new Error(
                result.message ||
                result.error ||
                'Failed to place bid'
            );
        }

        setListing(current => ({
            ...current,
            ...result.listing,
            viewerStatus: result.viewerStatus
        }));

        setIsBidModalOpen(false);
        setBidResult(result);
    };

    // ==========================================
    // Buy Now
    // ==========================================

    const handleBuyNow = async (purchaseData) => {

        const { response, result } =
            await postListingAction('buy', purchaseData);

        // Payment failed

        if (response.status === 402) {

            setIsBuyNowModalOpen(false);

            setPurchaseResult({
                success: false,
                listing,
                message: result.message || result.error
            });

            return;
        }

        if (!response.ok) {

            throw new Error(
                result.message ||
                result.error ||
                'Unable to complete purchase'
            );
        }

        setListing(current => ({
            ...current,
            ...result.listing,
            viewerStatus: result.viewerStatus,
            pendingOffer: null
        }));

        setPendingOffer(null);
        setIsBuyNowModalOpen(false);

        setPurchaseResult({
            ...result,
            success: true
        });
    };

    // ==========================================
    // Make an Offer
    // ==========================================

    const handleMakeOffer = async (offerData) => {

        const { response, result } =
            await postListingAction('offers', offerData);

        if (!response.ok) {

            throw new Error(
                result.message ||
                result.error ||
                'Unable to send offer'
            );
        }

        setListing(current => ({
            ...current,
            ...result.listing,

            viewerStatus:
                current.viewerStatus === 'leading' ||
                current.viewerStatus === 'outbid'
                    ? current.viewerStatus
                    : result.viewerStatus,

            pendingOffer: result.offer
        }));

        setPendingOffer(result.offer);
        setIsOfferModalOpen(false);
        setOfferResult(result);
    };

    // ==========================================
    // Listed date
    // ==========================================

    const listedTimestamp = listing.listedAt
        ? new Date(listing.listedAt).getTime()
        : NaN;

    const listedDays = Number.isFinite(listedTimestamp)
        ? Math.max(
            0,
            Math.floor(
                (now - listedTimestamp) / 86400000
            )
        )
        : null;

    const listedLabel = listedDays === null
        ? null
        : listedDays === 0
            ? 'Listed today'
            : `Listed ${listedDays} day${listedDays === 1 ? '' : 's'} ago`;

    // ==========================================
    // Shared Desktop and Mobile Key Details
    // ==========================================

    const keyDetails = (

        <section className={styles.keyDetails}>

            <div>
                <small>Condition</small>
                <strong>
                    {listing.condition}
                </strong>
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
    );

    // ==========================================
    // Listing Details Page
    // ==========================================

    return (

        <main className={styles.container}>

            {/* Desktop and Mobile Breadcrumb */}

            <div className={styles.breadcrumb}>

                <span className={styles.desktopBreadcrumb}>
                    Home &gt; Marketplace &gt;{' '}
                    {listing.categoryPath.join(' > ')}
                </span>

                <span className={styles.mobileBreadcrumb}>
                    {listing.categoryPath.at(-1) ||
                        'Marketplace'}
                </span>

                <span>
                    Listing #{listing.listingNumber}
                </span>

            </div>

            <div className={styles.mainLayout}>

                {/* ==================================
                    Photo Gallery
                    ================================== */}

                <section className={styles.gallery}>

                    <div className={styles.mainPhoto}>

                        {photos.length > 0 ? (

                            <button
                                type="button"
                                className={styles.mainPhotoButton}
                                onClick={handleGalleryClick}
                                onTouchStart={handleGalleryTouchStart}
                                onTouchMove={handleGalleryTouchMove}
                                onTouchEnd={handleGalleryTouchEnd}
                                onTouchCancel={handleGalleryTouchCancel}
                                aria-label="View all photos"
                            >

                                <img
                                    src={photos[selectedPhoto]}
                                    alt={listing.title}
                                    draggable={false}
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

                    {/* Desktop thumbnails / Mobile indicators */}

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
                                aria-label={`Show photo ${index + 1}`}
                                aria-pressed={selectedPhoto === index}
                                onClick={() =>
                                    setSelectedPhoto(index)
                                }
                            >

                                <img
                                    src={photo}
                                    alt={`Photo ${index + 1}`}
                                />

                            </button>

                        ))}

                    </div>

                </section>

                {/* ==================================
                    Listing Information
                    ================================== */}

                <section className={styles.listingPanel}>

                    {/* Compare and Watchlist */}

                    <div className={styles.topActions}>

                        <button
                            type="button"
                            className={styles.compareButton}
                            aria-pressed={isCompared}
                            disabled={
                                compareLimitReached &&
                                !isCompared
                            }
                            onClick={() =>
                                handleCompare(listing)
                            }
                        >

                            {isCompared
                                ? '✓ Selected'
                                : 'Compare'}

                        </button>

                        <button
                            type="button"
                            className={
                                isWatching
                                    ? styles.watchlistSelected
                                    : styles.outlineButton
                            }
                            aria-pressed={isWatching}
                            disabled={
                                isUpdatingWatchlist ||
                                isCheckingAuth
                            }
                            onClick={handleWatchlist}
                        >

                            {isUpdatingWatchlist
                                ? 'Updating...'
                                : isWatching
                                    ? '✓ Added to watchlist'
                                    : 'Add to watchlist'}

                        </button>

                    </div>

                    {/* Compare selection information */}

                    {compareIds.length > 0 && (

                        <p
                            className={styles.smallText}
                            role="status"
                        >
                            {compareIds.length} of 3 items selected
                            for comparison.
                        </p>

                    )}

                    {/* Listing title */}

                    <h1>{listing.title}</h1>

                    {/* Listed date and watching count */}

                    <p
                        className={styles.muted}
                        aria-live="polite"
                    >

                        {listedLabel && (

                            <span className={styles.mobileListedAt}>
                                {listedLabel}{' · '}
                            </span>

                        )}

                        {listing.watchingCount} watching

                    </p>

                    {/* Mobile Key Details */}

                    <div className={styles.mobileKeyDetails}>
                        {keyDetails}
                    </div>

                    {/* Authentication and Watchlist errors */}

                    {authError && (

                        <p
                            className={styles.authError}
                            role="alert"
                        >
                            {authError}
                        </p>

                    )}

                    {/* Authentication loading state */}

                    {isCheckingAuth && (

                        <p
                            className={styles.smallText}
                            role="status"
                        >
                            Checking your login...
                        </p>

                    )}

                    {/* ==================================
                        Current Bid Card
                        ================================== */}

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

                        {/* Auction countdown */}

                        <div
                            className={
                                closingSoon
                                    ? styles.closingSoon
                                    : styles.countdown
                            }
                        >

                            <AuctionCountdown
                                closesAt={listing.closesAt}
                                status={listing.status}
                                now={now}
                            />

                        </div>

                        {/* Personal auction status */}

                        <AuctionStatus
                            viewerStatus={listing.viewerStatus}
                            auctionClosed={auctionClosed}
                            listingStatus={listing.status}
                        />

                        {/* Place bid */}

                        <button
                            type="button"
                            className={styles.outlineButton}
                            disabled={
                                auctionClosed ||
                                isCheckingAuth
                            }
                            onClick={openBidModal}
                        >
                            Place bid
                        </button>

                        {/* Offer pending state */}

                        {pendingOffer && !auctionClosed && (

                            <div
                                className={styles.offerPending}
                                role="status"
                            >

                                <strong>Offer pending</strong>

                                <p>
                                    Your offer of{' '}
                                    {formatPrice(pendingOffer.amount)}
                                    {' '}is waiting for the seller's
                                    response.
                                </p>

                            </div>

                        )}

                        {/* Make an Offer */}

                        {listing.acceptsOffers && (

                            <>

                                <p className={styles.smallText}>
                                    The seller is open to offers
                                    on this listing.
                                </p>

                                <button
                                    type="button"
                                    className={styles.outlineButton}
                                    disabled={
                                        auctionClosed ||
                                        listing.buyNowPrice == null ||
                                        isCheckingAuth
                                    }
                                    onClick={openOfferModal}
                                >
                                    Make an offer
                                </button>

                            </>

                        )}

                    </div>

                    {/* ==================================
                        Buy Now Card
                        ================================== */}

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
                            type="button"
                            className={styles.primaryButton}
                            disabled={
                                listing.buyNowPrice == null ||
                                auctionClosed ||
                                isCheckingAuth
                            }
                            onClick={openBuyNowModal}
                        >
                            Buy Now
                        </button>

                    </div>

                    {/* ==================================
                        Seller Information
                        ================================== */}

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

            {/* Desktop Key Details */}

            <div className={styles.desktopKeyDetails}>
                {keyDetails}
            </div>

            {/* ==================================
                Expandable Details
                ================================== */}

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

            {/* Similar Listings */}

            <SimilarListings
                listingId={listing.id}
                selectedIds={compareIds}
                onCompare={handleCompare}
                onCompareSelected={handleCompareSelected}
            />

            {/* Shared Compare Tray */}

            <ListingCompareTray />

            {/* Photo Viewer */}

            {isPhotoViewerOpen && (

                <PhotoViewer
                    key={listing.id}
                    photos={photos}
                    initialIndex={selectedPhoto}
                    title={listing.title}
                    onClose={() =>
                        setIsPhotoViewerOpen(false)
                    }
                />

            )}

            {/* Place a Bid Modal */}

            {isBidModalOpen && (

                <BidModal
                    key={listing.id}
                    listing={listing}
                    onClose={() =>
                        setIsBidModalOpen(false)
                    }
                    onSubmit={handlePlaceBid}
                />

            )}

            {/* Bid Success Modal */}

            {bidResult && (

                <BidSuccessModal
                    result={bidResult}
                    onClose={() =>
                        setBidResult(null)
                    }
                />

            )}

            {/* Buy Now Modal */}

            {isBuyNowModalOpen && (

                <BuyNowModal
                    key={listing.id}
                    listing={listing}
                    onClose={() =>
                        setIsBuyNowModalOpen(false)
                    }
                    onSubmit={handleBuyNow}
                />

            )}

            {/* Purchase Result Modal */}

            {purchaseResult && (

                <PurchaseResultModal
                    result={purchaseResult}
                    onClose={() =>
                        setPurchaseResult(null)
                    }
                    onRetry={() => {

                        setPurchaseResult(null);

                        if (!auctionClosed) {
                            openBuyNowModal();
                        }
                    }}
                />

            )}

            {/* Make an Offer Modal */}

            {isOfferModalOpen && (

                <MakeOfferModal
                    key={listing.id}
                    listing={listing}
                    onClose={() =>
                        setIsOfferModalOpen(false)
                    }
                    onSubmit={handleMakeOffer}
                />

            )}

            {/* Offer Submitted Modal */}

            {offerResult && (

                <OfferSubmittedModal
                    result={offerResult}
                    onClose={() =>
                        setOfferResult(null)
                    }
                />

            )}

        </main>
    );
}

export default ListingPage;
