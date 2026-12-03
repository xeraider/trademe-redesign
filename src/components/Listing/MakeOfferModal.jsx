
import { useState } from 'react';

import useBottomSheet from '../../hooks/useBottomSheet.js';
import styles from '../../styles/Listing/BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function MakeOfferModal({ listing, onClose, onSubmit }) {

    const [amount, setAmount] = useState('');
    const [message, setMessage] = useState('');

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
    // Validate offer amount
    // ==========================================

    const offerAmount = Number(amount);

    const invalidAmount =
        amount === '' ||
        !Number.isFinite(offerAmount) ||
        offerAmount <= 0 ||
        !/^\d+(\.\d{1,2})?$/.test(amount);

    const offerTooHigh =
        listing.buyNowPrice != null &&
        offerAmount >= listing.buyNowPrice;

    // ==========================================
    // Check listing availability
    // ==========================================

    const unavailable =
        listing.status !== 'open' ||
        new Date(listing.closesAt) <= new Date() ||
        !listing.acceptsOffers;

    const canSubmit =
        !invalidAmount &&
        !offerTooHigh &&
        !unavailable &&
        !isSubmitting &&
        Boolean(onSubmit);

    // ==========================================
    // Submit offer to Backend
    // ==========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!canSubmit) return;

        try {

            setIsSubmitting(true);
            setSubmitError('');

            await onSubmit({
                amount: offerAmount,
                message: message.trim()
            });

        } catch (err) {

            setSubmitError(
                err.message ||
                'Unable to send offer'
            );

        } finally {

            setIsSubmitting(false);
        }
    };

    return (

        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label="Make an offer"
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

                    <h2>Make an offer</h2>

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

                {/* ==================================
                    Product information
                    ================================== */}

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

                        </p>

                        {listing.buyNowPrice != null && (

                            <p>

                                Buy Now{' '}

                                {formatPrice(
                                    listing.buyNowPrice
                                )}

                            </p>

                        )}

                    </div>

                </div>

                {/* Backend error */}

                {submitError && (

                    <div
                        className={styles.error}
                        role="alert"
                    >

                        <strong>
                            Unable to send offer
                        </strong>

                        <p>{submitError}</p>

                    </div>

                )}

                {/* ==================================
                    Offer validation
                    ================================== */}

                {amount !== '' && invalidAmount && (

                    <div
                        className={styles.error}
                        role="alert"
                    >

                        Enter a valid amount greater than $0
                        with no more than two decimal places.

                    </div>

                )}

                {offerTooHigh && (

                    <div
                        className={styles.error}
                        role="alert"
                    >

                        Your offer must be less than{' '}

                        {formatPrice(listing.buyNowPrice)}.

                    </div>

                )}

                {/* Offer amount */}

                <label className={styles.amountBox}>

                    <span>Your offer (NZD)</span>

                    <input
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
                        value={amount}
                        disabled={isSubmitting}
                        aria-invalid={
                            amount !== '' &&
                            (invalidAmount || offerTooHigh)
                        }
                        onChange={(event) =>
                            setAmount(event.target.value)
                        }
                    />

                </label>

                <p className={styles.hint}>
                    {listing.buyNowPrice != null
                        ? 'Your offer must be less than the Buy Now price.'
                        : 'Enter the amount you would like to offer the seller.'}
                </p>

                {/* ==================================
                    Optional message to seller
                    ================================== */}

                <label className={styles.messageBox}>

                    <span>

                        Message to seller (optional)

                    </span>

                    <textarea
                        rows={4}
                        maxLength={500}
                        placeholder="Hi, would you accept this offer?"
                        value={message}
                        disabled={isSubmitting}
                        onChange={(event) =>
                            setMessage(event.target.value)
                        }
                    />

                    <small>

                        {message.length}/500

                    </small>

                </label>

                {/* ==================================
                    Offer summary
                    ================================== */}

                <div className={styles.summary}>

                    <div className={styles.total}>

                        <strong>Your offer</strong>

                        <strong>

                            {invalidAmount
                                ? '—'
                                : formatPrice(offerAmount)}

                        </strong>

                    </div>

                </div>

                {/* Offer agreement */}

                <p className={styles.agreement}>

                    The seller can accept or decline your offer.
                    Sending an offer does not complete a purchase.

                </p>

                {/* Listing unavailable warning */}

                {unavailable && (

                    <p
                        className={styles.error}
                        role="alert"
                    >

                        This listing is no longer
                        accepting offers.

                    </p>

                )}

                {/* ==================================
                    Submit offer
                    ================================== */}

                <button
                    type="submit"
                    className={styles.bidButton}
                    disabled={!canSubmit}
                >

                    {isSubmitting
                        ? 'Sending offer...'
                        : unavailable
                            ? 'Unavailable'
                            : invalidAmount
                                ? 'Send offer'
                                : `Send offer ${formatPrice(
                                    offerAmount
                                )}`}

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

export default MakeOfferModal;
