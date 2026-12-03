
import { useState } from 'react';

import useBottomSheet from '../../hooks/useBottomSheet.js';
import styles from '../../styles/Listing/BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function BuyNowModal({ listing, onClose, onSubmit }) {

    const [delivery, setDelivery] = useState(
        listing.pickupAllowed ? 'pickup' : 'shipping'
    );

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [submitError, setSubmitError] =
        useState('');

    // Shared Desktop Modal / Mobile Bottom Sheet

    const {
        dialogRef,
        requestClose,
        dialogHandlers,
        handleHandlers
    } = useBottomSheet({
        onClose,
        disabled: isSubmitting
    });

    // ==========================================
    // Calculate delivery cost
    // ==========================================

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

    // ==========================================
    // Check listing availability
    // ==========================================

    const unavailable =
        listing.status !== 'open' ||
        new Date(listing.closesAt) <= new Date() ||
        listing.buyNowPrice == null;

    const canSubmit =
        !unavailable &&
        deliveryAvailable &&
        !isSubmitting &&
        Boolean(onSubmit);

    // ==========================================
    // Submit purchase
    // ==========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!canSubmit) return;

        try {

            setIsSubmitting(true);
            setSubmitError('');

            await onSubmit({ delivery });

        } catch (err) {

            setSubmitError(
                err.message ||
                'Unable to complete purchase'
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
            {...dialogHandlers}
        >

            <form
                className={styles.modal}
                onSubmit={handleSubmit}
            >

                {/* Mobile swipe-down handle */}

                <div
                    className={styles.sheetHandle}
                    aria-hidden="true"
                    {...handleHandlers}
                >

                    <span />

                </div>

                {/* Modal header */}

                <div className={styles.header}>

                    <h2>Buy Now</h2>

                    <button
                        type="button"
                        className={styles.close}
                        disabled={isSubmitting}
                        onClick={requestClose}
                        aria-label="Close"
                    >

                        &times;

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

                        <strong>
                            {listing.title}
                        </strong>

                        <p>Buy Now price</p>

                        <strong>
                            {listing.buyNowPrice != null
                                ? formatPrice(listing.buyNowPrice)
                                : 'Unavailable'}
                        </strong>

                    </div>

                </div>

                {/* Backend errors */}

                {submitError && (

                    <div
                        className={styles.error}
                        role="alert"
                    >

                        <strong>
                            Unable to complete purchase
                        </strong>

                        <p>{submitError}</p>

                    </div>

                )}

                {/* ==================================
                    Delivery options
                    ================================== */}

                <h3>
                    How do you want to get it?
                </h3>

                {/* Pickup option */}

                {listing.pickupAllowed && (

                    <label className={styles.deliveryOption}>

                        <input
                            type="radio"
                            name="delivery"
                            value="pickup"
                            checked={delivery === 'pickup'}
                            disabled={isSubmitting}
                            onChange={() =>
                                setDelivery('pickup')
                            }
                        />

                        <span>
                            Pick up from {location}
                        </span>

                        <strong>Free</strong>

                    </label>

                )}

                {/* Shipping option */}

                {listing.shippingCost != null && (

                    <label className={styles.deliveryOption}>

                        <input
                            type="radio"
                            name="delivery"
                            value="shipping"
                            checked={delivery === 'shipping'}
                            disabled={isSubmitting}
                            onChange={() =>
                                setDelivery('shipping')
                            }
                        />

                        <span>
                            Ship to my address
                        </span>

                        <strong>
                            {formatPrice(listing.shippingCost)}
                        </strong>

                    </label>

                )}

                {/* ==================================
                    Order summary
                    ================================== */}

                <div className={styles.summary}>

                    <div>

                        <span>Item</span>

                        <strong>
                            {listing.buyNowPrice != null
                                ? formatPrice(listing.buyNowPrice)
                                : 'Unavailable'}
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
                            {listing.buyNowPrice != null
                                ? formatPrice(total)
                                : 'Unavailable'}
                        </strong>

                    </div>

                </div>

                {/* Purchase agreement */}

                {listing.buyNowPrice != null && (

                    <p className={styles.agreement}>

                        By confirming, you agree to purchase
                        this item for {formatPrice(total)}.

                    </p>

                )}

                {/* Listing unavailable warning */}

                {unavailable && (

                    <p
                        className={styles.error}
                        role="alert"
                    >

                        This item is no longer available
                        for purchase.

                    </p>

                )}

                {/* Delivery unavailable warning */}

                {!deliveryAvailable && !unavailable && (

                    <p
                        className={styles.error}
                        role="alert"
                    >

                        Please select an available delivery option.

                    </p>

                )}

                {/* Buy Now button */}

                <button
                    type="submit"
                    className={styles.bidButton}
                    disabled={!canSubmit}
                >

                    {isSubmitting
                        ? 'Processing...'
                        : unavailable
                            ? 'Unavailable'
                            : `Buy Now ${formatPrice(total)}`}

                </button>

                {/* Cancel button */}

                <button
                    type="button"
                    className={styles.cancelButton}
                    disabled={isSubmitting}
                    onClick={requestClose}
                >

                    Cancel

                </button>

            </form>

        </dialog>
    );
}

export default BuyNowModal;
