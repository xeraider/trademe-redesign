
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

const formatPrice = (price) =>
    price == null ? 'Unavailable' : `$${price.toFixed(2)}`;

function ListingPage() {
    const { id } = useParams();

    return <ListingDetails key={id} id={id} />;
}

function ListingDetails({ id }) {

    const navigate = useNavigate();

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

    // Auction countdown

    const [now, setNow] = useState(() => Date.now());

    // Prevent outdated requests from overwriting new data

    const requestState = useRef({
        submitting: false,
        version: 0
    });

    // Cancel authentication check when leaving the page

    useEffect(() => {
        return () => {
            authCheckRef.current?.abort();
        };
    }, []);

    // Update auction countdown every second

    useEffect(() => {

        const interval = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(interval);

    }, []);

    // Fetch listing details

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

                    // Restore pending offer from Backend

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

    // Automatically refresh listing data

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

                // Ignore outdated requests

                if (
                    !controller.signal.aborted &&
                    !requestState.current.submitting &&
                    requestVersion ===
                        requestState.current.version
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

        // Refresh every 3 seconds while bidding
        // Otherwise refresh every 5 seconds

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

    // Check if auction is closed

    const auctionClosed =
        listing.status !== 'open' ||
        new Date(listing.closesAt).getTime() <= now;

    // Check if auction is closing within one hour

    const closingSoon =
        !auctionClosed &&
        new Date(listing.closesAt).getTime() - now <= 3600000;

    // Redirect unauthenticated users to Login

    const redirectToLogin = () => {

        navigate('/login', {
            state: {
                returnTo: `/listings/${encodeURIComponent(id)}`
            }
        });
    };

    // Check authentication before opening a modal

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

            // User is not logged in

            if (response.status === 401) {
                redirectToLogin();
                return;
            }

            // Authentication server error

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

            // User is authenticated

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

    // Shared POST request function

    const postListingAction = async (action, data) => {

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
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    credentials: 'same-origin',

                    body: JSON.stringify(data)
                }
            );

            // Session expired or user logged out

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

    // Submit bid to Backend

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

        // Update listing and viewer status

        setListing(current => ({
            ...current,
            ...result.listing,
            viewerStatus: result.viewerStatus
        }));

        // Close bid modal

        setIsBidModalOpen(false);

        // Open bid success modal

        setBidResult(result);
    };

    // Submit Buy Now purchase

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

        // Other Backend errors

        if (!response.ok) {
            throw new Error(
                result.message ||
                result.error ||
                'Unable to complete purchase'
            );
        }

        // Update listing and viewer status

        setListing({
            ...result.listing,
            viewerStatus: result.viewerStatus,
            pendingOffer: null
        });

        // Clear pending offer state

        setPendingOffer(null);

        // Close Buy Now modal

        setIsBuyNowModalOpen(false);

        // Open purchase success modal

        setPurchaseResult({
            ...result,
            success: true
        });
    };

    // Submit offer to Backend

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

        // Update listing and preserve bid status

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

        // Save pending offer

        setPendingOffer(result.offer);

        // Close Make an Offer modal

        setIsOfferModalOpen(false);

        // Open Offer Submitted modal

        setOfferResult(result);
    };

    return (
        <main className={styles.container}>

            {/* Breadcrumb */}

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
                                onClick={() =>
                                    setIsPhotoViewerOpen(true)
                                }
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

                    {/* Photo thumbnails */}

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

                {/* Listing information */}

                <section className={styles.listingPanel}>

                    {/* Compare and Watchlist */}

                    <div className={styles.topActions}>

                        <button
                            type="button"
                            className={styles.compareButton}
                            disabled
                        >
                            Compare
                        </button>

                        <button
                            type="button"
                            className={styles.outlineButton}
                            disabled
                        >
                            Add to watchlist
                        </button>

                    </div>

                    {/* Listing title */}

                    <h1>{listing.title}</h1>

                    <p className={styles.muted}>
                        {listing.watchingCount} watching
                    </p>

                    {/* Authentication error */}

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

                        {/* Authenticated Place Bid */}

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

                                    {formatPrice(
                                        pendingOffer.amount
                                    )}

                                    {' '}is waiting for the seller's
                                    response.

                                </p>

                            </div>

                        )}

                        {/* Make an offer */}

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

                    {/* Buy Now */}

                    <div className={styles.card}>

                        <h3>Buy Now</h3>

                        <h2>
                            {formatPrice(listing.buyNowPrice)}
                        </h2>

                        {/* Delivery information */}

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

                        {/* Authenticated Buy Now */}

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

                        {/* Seller verification */}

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

            {/* Expandable details */}

            <section className={styles.details}>

                {/* Description */}

                <details open>

                    <summary>Description</summary>

                    <p>{listing.description}</p>

                </details>

                {/* Item details */}

                <details>

                    <summary>Item details</summary>

                    <p>Colour: {listing.colour}</p>

                    <p>Material: {listing.material}</p>

                    <p>Size: {listing.size}</p>

                    <p>Dimensions: {listing.dimensions}</p>

                </details>

                {/* Seller information */}

                <details>

                    <summary>Seller information</summary>

                    <p>{listing.seller.name}</p>

                    <p>{listing.seller.rating}% positive</p>

                </details>

                {/* Shipping and pickup */}

                <details>

                    <summary>Shipping & pickup</summary>

                    <p>

                        Shipping: {formatPrice(
                            listing.shippingCost
                        )}

                    </p>

                    <p>

                        Pickup: {listing.pickupAllowed
                            ? 'Free'
                            : 'Unavailable'}

                    </p>

                </details>

                {/* Questions and answers */}

                <details>

                    <summary>Questions & answers</summary>

                    <p>No questions available yet.</p>

                </details>

            </section>

            {/* Similar listings */}

            <SimilarListings
                listingId={listing.id}
            />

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
