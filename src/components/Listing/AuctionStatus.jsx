
import styles from '../../styles/Listing/AuctionStatus.module.css';

function AuctionStatus({
    viewerStatus,
    auctionClosed,
    listingStatus
}) {

    if (viewerStatus === 'won') {
        return (
            <div className={styles.success} role="status">

                <strong>✓ You won!</strong>

                <p>
                    You've successfully won this item.
                </p>

            </div>
        );
    }

    if (
        auctionClosed ||
        viewerStatus === 'closed'
    ) {
        return (
            <div className={styles.closed} role="status">

                <strong>
                    {listingStatus === 'sold'
                        ? 'Sold'
                        : 'Auction closed'}
                </strong>

                <p>
                    This listing is no longer
                    accepting bids.
                </p>

            </div>
        );
    }

    if (viewerStatus === 'leading') {
        return (
            <div className={styles.success} role="status">

                <strong>✓ You are leading</strong>

                <p>
                    You're currently the highest bidder.
                </p>

            </div>
        );
    }

    if (viewerStatus === 'outbid') {
        return (
            <div className={styles.warning} role="status">

                <strong>You've been outbid</strong>

                <p>
                    Place another bid to stay in the auction.
                </p>

            </div>
        );
    }

    if (viewerStatus === 'signed_out') {
        return (
            <p className={styles.hint}>
                Log in to place a bid, buy this item
                or make an offer.
            </p>
        );
    }

    return null;
}

export default AuctionStatus;
