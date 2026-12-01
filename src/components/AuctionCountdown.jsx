
function AuctionCountdown({ closesAt, status, now }) {

    const remaining = Math.max(
        0,
        new Date(closesAt).getTime() - now
    );

    if (status === 'sold') {
        return <strong>Sold</strong>;
    }

    if (status !== 'open' || remaining === 0) {
        return <strong>Auction closed</strong>;
    }

    const totalSeconds = Math.ceil(remaining / 1000);

    const days = Math.floor(totalSeconds / 86400);

    const hours = Math.floor(
        (totalSeconds % 86400) / 3600
    );

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    const pad = (value) =>
        String(value).padStart(2, '0');

    const closingSoon = remaining <= 3600000;

    return (
        <div>
            {closingSoon && (
                <strong>Closing soon — </strong>
            )}

            <span>
                Closes in{' '}

                {days > 0 && `${days}d `}

                {pad(hours)}h{' '}
                {pad(minutes)}m

                {closingSoon && ` ${pad(seconds)}s`}
            </span>
        </div>
    );
}

export default AuctionCountdown;
