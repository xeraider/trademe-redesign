
import { useEffect, useRef } from 'react';
import styles from './BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function OfferSubmittedModal({ result, onClose }) {

    const dialogRef = useRef(null);

    const { listing, offer } = result;

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label="Offer submitted"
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

                {/* Development preview */}

                {result.preview && (
                    <p className={styles.hint}>
                        Design preview — no offer submitted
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

                    <h2>Offer submitted</h2>

                    <p className={styles.successMessage}>
                        Your offer has been sent to the seller.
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
                            Buy Now: {' '}
                            {formatPrice(listing.buyNowPrice)}
                        </p>

                    </div>

                </div>

                {/* Offer summary */}

                <div className={styles.summary}>

                    <div>
                        <span>Your offer</span>

                        <strong>
                            {formatPrice(offer.amount)}
                        </strong>
                    </div>

                    <div>
                        <span>Status</span>

                        <strong>
                            Waiting for seller
                        </strong>
                    </div>

                </div>

                {/* Message to seller */}

                {offer.message && (
                    <div className={styles.summary}>

                        <strong>Message to seller</strong>

                        <p>{offer.message}</p>

                    </div>
                )}

                <p className={styles.agreement}>
                    The seller can accept or decline your offer.
                    No payment has been taken.
                </p>

                <button
                    type="button"
                    className={styles.bidButton}
                    onClick={onClose}
                >
                    Done
                </button>

            </div>

        </dialog>
    );
}

export default OfferSubmittedModal;
