
import useBottomSheet from '../../hooks/useBottomSheet.js';
import styles from '../../styles/Listing/BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function BidSuccessModal({ result, onClose }) {

    const { bid, listing } = result;

    // Shared Desktop Modal / Mobile Bottom Sheet

    const {
        dialogRef,
        requestClose,
        dialogHandlers,
        handleHandlers
    } = useBottomSheet({
        onClose
    });

    return (

        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label="Bid placed"
            {...dialogHandlers}
        >

            <div className={styles.modal}>

                {/* Mobile swipe-down handle */}

                <div
                    className={styles.sheetHandle}
                    aria-hidden="true"
                    {...handleHandlers}
                >

                    <span />

                </div>

                {/* Close button */}

                <div className={styles.successHeader}>

                    <button
                        type="button"
                        className={styles.close}
                        onClick={requestClose}
                        aria-label="Close"
                    >

                        &times;

                    </button>

                </div>

                {/* Preview warning */}

                {result.preview && (

                    <p className={styles.hint}>

                        Design preview — no bid submitted

                    </p>

                )}

                {/* Success message */}

                <div className={styles.successContent}>

                    <div
                        className={styles.successIcon}
                        aria-hidden="true"
                    >

                        ✓

                    </div>

                    <h2>Bid placed</h2>

                    <p className={styles.successMessage}>

                        You are the highest bidder!

                    </p>

                </div>

                {/* Product information */}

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

                            You're currently leading this auction.

                        </p>

                    </div>

                </div>

                {/* Bid summary */}

                <div className={styles.summary}>

                    <div>

                        <span>Your bid</span>

                        <strong>
                            {formatPrice(bid.amount)}
                        </strong>

                    </div>

                    <div>

                        <span>Delivery</span>

                        <strong>

                            {bid.delivery === 'pickup'
                                ? 'Pickup, free'
                                : formatPrice(
                                    bid.shippingCost
                                )}

                        </strong>

                    </div>

                    <div className={styles.total}>

                        <strong>Total</strong>

                        <strong>
                            {formatPrice(bid.total)}
                        </strong>

                    </div>

                </div>

                {/* Done button */}

                <button
                    type="button"
                    className={styles.bidButton}
                    onClick={requestClose}
                >

                    Done

                </button>

                {/* Future My Bids integration */}

                <button
                    type="button"
                    className={styles.successLink}
                    disabled
                >

                    See my bids

                </button>

            </div>

        </dialog>
    );
}

export default BidSuccessModal;
