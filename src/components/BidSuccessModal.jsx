
import { useEffect, useRef } from 'react';
import styles from './BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function BidSuccessModal({ result, onClose }) {

    const dialogRef = useRef(null);

    const { bid, listing } = result;

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label="Bid placed"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
        >

            <div className={styles.modal}>

                <div className={styles.successHeader}>

                    <button
                        type="button"
                        className={styles.close}
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ×
                    </button>

                </div>

                {result.preview && (
                    <p className={styles.hint}>
                        Design preview — no bid submitted
                    </p>
                )}

                <div className={styles.successContent}>

                    <div className={styles.successIcon}>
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
                        <strong>{listing.title}</strong>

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
                                : formatPrice(bid.shippingCost)}
                        </strong>
                    </div>

                    <div className={styles.total}>

                        <strong>Total</strong>

                        <strong>
                            {formatPrice(bid.total)}
                        </strong>

                    </div>

                </div>

                <button
                    type="button"
                    className={styles.bidButton}
                    onClick={onClose}
                >
                    Done
                </button>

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
