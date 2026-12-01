
import { useEffect, useRef, useState } from 'react';
import styles from './PhotoViewer.module.css';

function PhotoViewer({
    photos = [],
    initialIndex = 0,
    title = 'Product',
    onClose
}) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    const previousPhoto = () => {
        setCurrentIndex(index =>
            (index - 1 + photos.length) % photos.length
        );
    };

    const nextPhoto = () => {
        setCurrentIndex(index =>
            (index + 1) % photos.length
        );
    };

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

                    <span>
                        {photos.length
                            ? currentIndex + 1
                            : 0} of {photos.length}
                    </span>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={onClose}
                    >
                        Close ×
                    </button>

                </div>

                {/* Main photograph */}

                <div className={styles.mainArea}>

                    <button
                        type="button"
                        className={styles.arrow}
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
                        />
                    ) : (
                        <p>No photos available</p>
                    )}

                    <button
                        type="button"
                        className={styles.arrow}
                        onClick={nextPhoto}
                        disabled={photos.length < 2}
                        aria-label="Next photo"
                    >
                        &#10095;
                    </button>

                </div>

                {/* Thumbnails */}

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
                            onClick={() => setCurrentIndex(index)}
                            aria-label={`View photo ${index + 1}`}
                            aria-pressed={currentIndex === index}
                        >
                            <img
                                src={photo}
                                alt={`Thumbnail ${index + 1}`}
                            />
                        </button>
                    ))}

                </div>

            </div>
        </dialog>
    );
}

export default PhotoViewer;
