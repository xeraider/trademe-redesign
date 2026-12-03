
import useBottomSheet from '../../hooks/useBottomSheet.js';
import styles from '../../styles/Listing/BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function PurchaseResultModal({
    result,
    onClose,
    onRetry
}) {

    const {
        listing,
        purchase,
        success
    } = result;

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
            aria-label={
                success
                    ? 'Purchase successful'
                    : 'Payment failed'
            }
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

                {/* Development preview */}

                {result.preview && (

                    <p className={styles.hint}>

                        Design preview — no purchase submitted

                    </p>

                )}

                {/* ==================================
                    Purchase result
                    ================================== */}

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

                        <strong>
                            {listing.title}
                        </strong>

                        <p>

                            Buy Now price{' '}

                            {formatPrice(listing.buyNowPrice)}

                        </p>

                    </div>

                </div>

                {/* ==================================
                    Successful purchase
                    ================================== */}

                {success ? (

                    <>

                        <div className={styles.summary}>

                            {/* Item price */}

                            <div>

                                <span>Item</span>

                                <strong>
                                    {formatPrice(purchase.amount)}
                                </strong>

                            </div>

                            {/* Delivery price */}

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

                            {/* Total */}

                            <div className={styles.total}>

                                <strong>Total</strong>

                                <strong>
                                    {formatPrice(purchase.total)}
                                </strong>

                            </div>

                        </div>

                        {/* Simulated payment notice */}

                        <p className={styles.agreement}>

                            This is a simulated purchase.
                            No real payment has been taken.

                        </p>

                        {/* Done button */}

                        <button
                            type="button"
                            className={styles.bidButton}
                            onClick={requestClose}
                        >

                            Done

                        </button>

                    </>

                ) : (

                    <>

                        {/* ==================================
                            Payment failure
                            ================================== */}

                        <p
                            className={styles.error}
                            role="alert"
                        >

                            {result.message ||
                                'Payment failed. Please try again.'}

                        </p>

                        <p className={styles.hint}>

                            No payment has been taken.
                            Please try again.

                        </p>

                        {/* Retry purchase */}

                        <button
                            type="button"
                            className={styles.bidButton}
                            onClick={onRetry}
                            disabled={!onRetry}
                        >

                            Try again

                        </button>

                        {/* Cancel */}

                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={requestClose}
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
