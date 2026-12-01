
import { useEffect, useRef } from 'react';
import styles from './BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function PurchaseResultModal({
    result,
    onClose,
    onRetry
}) {

    const dialogRef = useRef(null);

    const { listing, purchase, success } = result;

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label={
                success
                    ? 'Purchase successful'
                    : 'Payment failed'
            }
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
                        Design preview — no purchase submitted
                    </p>
                )}

                {/* Purchase result */}

                <div className={styles.successContent}>

                    <div
                        className={
                            success
                                ? styles.successIcon
                                : styles.failureIcon
                        }
                        aria-hidden="true"
                    >
                        {success ? '✓' : '!'}
                    </div>

                    <h2>
                        {success
                            ? 'Purchase successful'
                            : 'Payment failed'}
                    </h2>

                    <p
                        className={
                            success
                                ? styles.successMessage
                                : styles.failureMessage
                        }
                    >
                        {success
                            ? "You've purchased this item!"
                            : "We couldn't complete your purchase."}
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
                            Buy Now price{' '}
                            {formatPrice(listing.buyNowPrice)}
                        </p>

                    </div>

                </div>

                {/* Successful purchase */}

                {success ? (
                    <>

                        <div className={styles.summary}>

                            <div>
                                <span>Item</span>
                                <strong>
                                    {formatPrice(purchase.amount)}
                                </strong>
                            </div>

                            <div>
                                <span>Delivery</span>

                                <strong>
                                    {purchase.delivery === 'pickup'
                                        ? 'Pickup, free'
                                        : formatPrice(
                                            purchase.shippingCost
                                        )}
                                </strong>
                            </div>

                            <div className={styles.total}>
                                <strong>Total</strong>

                                <strong>
                                    {formatPrice(purchase.total)}
                                </strong>
                            </div>

                        </div>

                        <p className={styles.agreement}>
                            This is a simulated purchase.
                            No real payment has been taken.
                        </p>

                        <button
                            type="button"
                            className={styles.bidButton}
                            onClick={onClose}
                        >
                            Done
                        </button>

                    </>
                ) : (
                    <>

                        <p className={styles.error} role="alert">
                            {result.message ||
                                'Payment failed. Please try again.'}
                        </p>

                        <p className={styles.hint}>
                            No payment has been taken.
                            Please try again.
                        </p>

                        <button
                            type="button"
                            className={styles.bidButton}
                            onClick={onRetry}
                        >
                            Try again
                        </button>

                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                    </>
                )}

            </div>

        </dialog>
    );
}

export default PurchaseResultModal;
