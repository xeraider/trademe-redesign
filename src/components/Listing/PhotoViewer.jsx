
import { useEffect, useRef, useState } from 'react';
import styles from '../../styles/Listing/PhotoViewer.module.css';

function PhotoViewer({
    photos = [],
    initialIndex = 0,
    title = 'Product',
    onClose
}) {

    const [currentIndex, setCurrentIndex] = useState(
        Math.max(
            0,
            Math.min(initialIndex, photos.length - 1)
        )
    );

    const dialogRef = useRef(null);

    // Mobile swipe tracking

    const touchStart = useRef(null);

    useEffect(() => {

        const dialog = dialogRef.current;

        dialog.showModal();

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        return () => {

            dialog.close();

            document.body.style.overflow =
                previousOverflow;
        };

    }, []);

    // Previous photograph

    const previousPhoto = () => {

        if (photos.length < 2) return;

        setCurrentIndex(index =>
            (index - 1 + photos.length) % photos.length
        );
    };

    // Next photograph

    const nextPhoto = () => {

        if (photos.length < 2) return;

        setCurrentIndex(index =>
            (index + 1) % photos.length
        );
    };

    // Keyboard navigation

    const handleKeyDown = (event) => {

        if (photos.length < 2) return;

        if (event.key === 'ArrowLeft') {

            event.preventDefault();

            previousPhoto();
        }

        if (event.key === 'ArrowRight') {

            event.preventDefault();

            nextPhoto();
        }
    };

    // ==========================================
    // Mobile swipe navigation
    // ==========================================

    const handleTouchStart = (event) => {

        if (event.touches.length !== 1) {

            touchStart.current = null;

            return;
        }

        touchStart.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY
        };
    };

    const handleTouchMove = (event) => {

        if (event.touches.length > 1) {
            touchStart.current = null;
        }
    };

    const handleTouchEnd = (event) => {

        const start = touchStart.current;

        touchStart.current = null;

        if (!start || photos.length < 2) return;

        const touch = event.changedTouches[0];

        if (!touch) return;

        const deltaX = touch.clientX - start.x;

        const deltaY = touch.clientY - start.y;

        // Ignore short movements and vertical scrolling

        if (
            Math.abs(deltaX) < 50 ||
            Math.abs(deltaX) <= Math.abs(deltaY)
        ) {
            return;
        }

        if (deltaX < 0) {

            nextPhoto();

        } else {

            previousPhoto();
        }
    };

    return (

        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-label={`${title} photo viewer`}
            onKeyDown={handleKeyDown}
            onCancel={(event) => {

                event.preventDefault();

                onClose();
            }}
        >

            <div className={styles.viewer}>

                {/* Top bar */}

                <div className={styles.topBar}>

                    <span aria-live="polite">

                        {photos.length
                            ? currentIndex + 1
                            : 0} of {photos.length}

                    </span>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={onClose}
                        aria-label="Close photo viewer"
                    >

                        Close ×

                    </button>

                </div>

                {/* Main photograph */}

                <div className={styles.mainArea}>

                    <button
                        type="button"
                        className={`${styles.arrow} ${styles.previousArrow}`}
                        onClick={previousPhoto}
                        disabled={photos.length < 2}
                        aria-label="Previous photo"
                    >

                        &#10094;

                    </button>

                    {photos.length > 0 ? (

                        <img
                            className={styles.mainImage}
                            src={photos[currentIndex]}
                            alt={`${title} - Photo ${currentIndex + 1}`}
                            draggable={false}
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                            onTouchCancel={() => {

                                touchStart.current = null;
                            }}
                        />

                    ) : (

                        <p>No photos available</p>

                    )}

                    <button
                        type="button"
                        className={`${styles.arrow} ${styles.nextArrow}`}
                        onClick={nextPhoto}
                        disabled={photos.length < 2}
                        aria-label="Next photo"
                    >

                        &#10095;

                    </button>

                </div>

                {/* Desktop thumbnails / Mobile thumbnails */}

                <div className={styles.thumbnails}>

                    {photos.map((photo, index) => (

                        <button
                            type="button"
                            key={index}
                            className={
                                currentIndex === index
                                    ? styles.activeThumbnail
                                    : styles.thumbnail
                            }
                            onClick={() =>
                                setCurrentIndex(index)
                            }
                            aria-label={`View photo ${index + 1}`}
                            aria-pressed={currentIndex === index}
                        >

                            <img
                                src={photo}
                                alt={`Thumbnail ${index + 1}`}
                                draggable={false}
                            />

                        </button>

                    ))}

                </div>

            </div>

        </dialog>
    );
}

export default PhotoViewer;
