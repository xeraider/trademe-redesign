
import { useEffect, useRef, useState } from 'react';
import styles from './BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function BuyNowModal({ listing, onClose, onSubmit }) {

    const [delivery, setDelivery] = useState(
        listing.pickupAllowed ? 'pickup' : 'shipping'
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => dialog.close();
    }, []);

    // Calculate delivery cost

    const deliveryCost =
        delivery === 'shipping'
            ? listing.shippingCost ?? 0
            : 0;

    const total = Math.round(
        (listing.buyNowPrice + deliveryCost) * 100
    ) / 100;

    const deliveryAvailable =
        delivery === 'pickup'
            ? listing.pickupAllowed
            : listing.shippingCost != null;

    const location = [
        listing.location.suburb,
        listing.location.city
    ].filter(Boolean).join(', ');

    // Check listing availability

    const unavailable =
        listing.status !== 'open' ||
        new Date(listing.closesAt) <= new Date() ||
        listing.buyNowPrice == null;

    // Submit purchase

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (
            unavailable ||
            !deliveryAvailable ||
            isSubmitting ||
            !onSubmit
        ) {
            return;
        }

        try {
            setIsSubmitting(true);
            setSubmitError('');

            await onSubmit({ delivery });

        } catch (err) {
            setSubmitError(
                err.message || 'Unable to complete purchase'
            );

        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label="Buy Now"
            onCancel={(event) => {
                event.preventDefault();

                if (!isSubmitting) {
                    onClose();
                }
            }}
        >

            <form
                className={styles.modal}
                onSubmit={handleSubmit}
            >

                {/* Header */}

                <div className={styles.header}>

                    <h2>Buy Now</h2>

                    <button
                        type="button"
                        className={styles.close}
                        disabled={isSubmitting}
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ×
                    </button>

                </div>

                {/* Product summary */}

                <div className={styles.product}>

                    {listing.photos?.[0] && (
                        <img
                            src={listing.photos[0]}
                            alt={listing.title}
                        />
                    )}

                    <div>

                        <strong>{listing.title}</strong>

                        <p>
                            Buy Now price
                        </p>

                        <strong>
                            {formatPrice(listing.buyNowPrice)}
                        </strong>

                    </div>

                </div>

                {/* Backend errors */}

                {submitError && (
                    <div
                        className={styles.error}
                        role="alert"
                    >
                        <strong>Unable to complete purchase</strong>

                        <p>{submitError}</p>
                    </div>
                )}

                {/* Delivery options */}

                <h3>How do you want to get it?</h3>

                {listing.pickupAllowed && (
                    <label className={styles.deliveryOption}>

                        <input
                            type="radio"
                            name="delivery"
                            value="pickup"
                            checked={delivery === 'pickup'}
                            disabled={isSubmitting}
                            onChange={() => setDelivery('pickup')}
                        />

                        <span>Pick up from {location}</span>

                        <strong>Free</strong>

                    </label>
                )}

                {listing.shippingCost != null && (
                    <label className={styles.deliveryOption}>

                        <input
                            type="radio"
                            name="delivery"
                            value="shipping"
                            checked={delivery === 'shipping'}
                            disabled={isSubmitting}
                            onChange={() => setDelivery('shipping')}
                        />

                        <span>Ship to my address</span>

                        <strong>
                            {formatPrice(listing.shippingCost)}
                        </strong>

                    </label>
                )}

                {/* Order summary */}

                <div className={styles.summary}>

                    <div>
                        <span>Item</span>

                        <strong>
                            {formatPrice(listing.buyNowPrice)}
                        </strong>
                    </div>

                    <div>
                        <span>Delivery</span>

                        <strong>
                            {delivery === 'pickup'
                                ? 'Pickup, free'
                                : formatPrice(deliveryCost)}
                        </strong>
                    </div>

                    <div className={styles.total}>

                        <strong>Total</strong>

                        <strong>
                            {formatPrice(total)}
                        </strong>

                    </div>

                </div>

                <p className={styles.agreement}>
                    By confirming, you agree to purchase
                    this item for {formatPrice(total)}.
                </p>

                {unavailable && (
                    <p className={styles.error}>
                        This item is no longer available
                        for purchase.
                    </p>
                )}

                {/* Buy Now button */}

                <button
                    type="submit"
                    className={styles.bidButton}
                    disabled={
                        unavailable ||
                        !deliveryAvailable ||
                        isSubmitting ||
                        !onSubmit
                    }
                >
                    {isSubmitting
                        ? 'Processing...'
                        : `Buy Now ${formatPrice(total)}`}
                </button>

                {/* Cancel */}

                <button
                    type="button"
                    className={styles.cancelButton}
                    disabled={isSubmitting}
                    onClick={onClose}
                >
                    Cancel
                </button>

            </form>

        </dialog>
    );
}

export default BuyNowModal;
