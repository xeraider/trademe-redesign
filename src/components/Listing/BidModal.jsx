
import { useRef, useState } from 'react';

import useBottomSheet from '../../hooks/useBottomSheet.js';
import styles from '../../styles/Listing/BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function BidModal({ listing, onClose, onSubmit }) {

    const [initialBid] = useState(listing.currentBid);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [submitError, setSubmitError] =
        useState('');

    const bidChanged =
        listing.currentBid > initialBid;

    const minimumBid = Math.round(
        (listing.currentBid + 1) * 100
    ) / 100;

    const [amount, setAmount] = useState(
        minimumBid.toFixed(2)
    );

    const [delivery, setDelivery] = useState(
        listing.pickupAllowed
            ? 'pickup'
            : 'shipping'
    );

    const inputRef = useRef(null);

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
    // Bid validation
    // ==========================================

    const bidAmount = Number(amount);

    const bidTooLow =
        amount === '' ||
        !Number.isFinite(bidAmount) ||
        bidAmount < minimumBid;

    const invalidPrecision =
        !/^\d+(\.\d{1,2})?$/.test(amount);

    const deliveryAvailable =
        delivery === 'pickup'
            ? listing.pickupAllowed
            : listing.shippingCost != null;

    const deliveryCost =
        delivery === 'shipping'
            ? listing.shippingCost ?? 0
            : 0;

    const total = Math.round(
        (bidAmount + deliveryCost) * 100
    ) / 100;

    const location = [
        listing.location.suburb,
        listing.location.city
    ].filter(Boolean).join(', ');

    const auctionClosed =
        listing.status !== 'open' ||
        new Date(listing.closesAt) <= new Date();

    const canSubmit =
        !bidTooLow &&
        !invalidPrecision &&
        deliveryAvailable &&
        !auctionClosed &&
        !isSubmitting &&
        Boolean(onSubmit);

    // ==========================================
    // Submit bid to Backend
    // ==========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!canSubmit) return;

        try {

            setIsSubmitting(true);
            setSubmitError('');

            await onSubmit({
                amount: bidAmount,
                delivery
            });

        } catch (err) {

            setSubmitError(
                err.message ||
                'Failed to place bid'
            );

        } finally {

            setIsSubmitting(false);
        }
    };

    return (

        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label="Place a bid"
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

                    <h2>Place a bid</h2>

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

                        <p>

                            Current bid{' '}
                            {formatPrice(listing.currentBid)}

                            {listing.buyNowPrice != null &&
                                ` · Buy Now ${formatPrice(
                                    listing.buyNowPrice
                                )}`}

                        </p>

                        <p>
                            {listing.bidCount} bids
                        </p>

                    </div>

                </div>

                {/* Backend error */}

                {submitError && (

                    <div
                        className={styles.error}
                        role="alert"
                    >

                        <strong>
                            Unable to place bid
                        </strong>

                        <p>{submitError}</p>

                    </div>

                )}

                {/* Outbid warning */}

                {bidChanged && (

                    <div
                        className={styles.priceWarning}
                        role="alert"
                    >

                        <strong>
                            The current bid has changed
                        </strong>

                        <p>

                            Another bidder has placed a higher bid.

                            The new minimum bid is{' '}
                            {formatPrice(minimumBid)}.

                        </p>

                    </div>

                )}

                {/* Minimum bid validation */}

                {bidTooLow && (

                    <div
                        className={styles.error}
                        role="alert"
                    >

                        <strong>
                            Your bid is too low
                        </strong>

                        <p>

                            Enter{' '}
                            {formatPrice(minimumBid)}
                            {' '}or more.

                        </p>

                    </div>

                )}

                {/* Decimal precision validation */}

                {!bidTooLow && invalidPrecision && (

                    <div
                        className={styles.error}
                        role="alert"
                    >

                        Enter an amount with no more
                        than two decimal places.

                    </div>

                )}

                {/* Bid amount */}

                <label className={styles.amountBox}>

                    <span>Your bid (NZD)</span>

                    <input
                        ref={inputRef}
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min={minimumBid}
                        value={amount}
                        disabled={isSubmitting}
                        onChange={(event) =>
                            setAmount(event.target.value)
                        }
                    />

                </label>

                <p className={styles.hint}>

                    Minimum bid{' '}
                    {formatPrice(minimumBid)}.

                    You can bid more if you want to stay ahead.

                </p>

                {/* Delivery options */}

                <h3>
                    How do you want to get it?
                </h3>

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

                        <strong>
                            Free
                        </strong>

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
                            onChange={() =>
                                setDelivery('shipping')
                            }
                        />

                        <span>
                            Ship to my address
                        </span>

                        <strong>

                            {formatPrice(
                                listing.shippingCost
                            )}

                        </strong>

                    </label>

                )}

                {/* Order summary */}

                <div className={styles.summary}>

                    <div>

                        <span>Item</span>

                        <strong>
                            {formatPrice(bidAmount)}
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

                {/* Bid agreement */}

                <p className={styles.agreement}>

                    If you win, you agree to buy this item for{' '}

                    {formatPrice(bidAmount)}

                    {' '}plus delivery.

                    Bids can't be withdrawn.

                </p>

                {/* Auction closed warning */}

                {auctionClosed && (

                    <p
                        className={styles.error}
                        role="alert"
                    >

                        This auction has closed.

                    </p>

                )}

                {/* Submit bid */}

                <button
                    type="submit"
                    className={styles.bidButton}
                    disabled={!canSubmit}
                >

                    {isSubmitting
                        ? 'Placing bid...'
                        : `Bid ${formatPrice(total)}`}

                </button>

                {/* Edit and Cancel buttons */}

                <div className={styles.actions}>

                    <button
                        type="button"
                        className={styles.editButton}
                        disabled={isSubmitting}
                        onClick={() => {

                            inputRef.current?.focus();
                            inputRef.current?.select();

                        }}
                    >

                        Edit amount

                    </button>

                    <button
                        type="button"
                        className={styles.cancelButton}
                        disabled={isSubmitting}
                        onClick={requestClose}
                    >

                        Cancel

                    </button>

                </div>

            </form>

        </dialog>
    );
}

export default BidModal;
