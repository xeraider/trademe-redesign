
import useBottomSheet from '../../hooks/useBottomSheet.js';
import styles from '../../styles/Listing/BidModal.module.css';

const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

function OfferSubmittedModal({ result, onClose }) {

    const { listing, offer } = result;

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
            aria-label="Offer submitted"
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

                        Design preview — no offer submitted

                    </p>

                )}

                {/* ==================================
                    Success message
                    ================================== */}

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

                            Buy Now:{' '}

                            {formatPrice(listing.buyNowPrice)}

                        </p>

                    </div>

                </div>

                {/* ==================================
                    Offer summary
                    ================================== */}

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

                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: '8px'
                            }}
                        >

                            <strong>
                                Message to seller
                            </strong>

                            <p
                                style={{
                                    margin: 0,
                                    maxWidth: '100%',
                                    overflowWrap: 'anywhere',
                                    whiteSpace: 'pre-wrap'
                                }}
                            >

                                {offer.message}

                            </p>

                        </div>

                    </div>

                )}

                {/* Offer agreement */}

                <p className={styles.agreement}>

                    The seller can accept or decline your offer.
                    No payment has been taken.

                </p>

                {/* Done button */}

                <button
                    type="button"
                    className={styles.bidButton}
                    onClick={requestClose}
                >

                    Done

                </button>

            </div>

        </dialog>
    );
}

export default OfferSubmittedModal;
