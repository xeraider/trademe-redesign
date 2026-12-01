// Listing photo carousel at the top of each compare column: Figma "Main image" 13:16838.
import { useState } from 'react';

import arrowIcon from '../../assets/Comparisons/icon-photo-arrow.svg';
import styles from '../../styles/Comparisons/CompareImageCarousel.module.css';

const CompareImageCarousel = ({ photos = [], title }) => {
  const [index, setIndex] = useState(0);
  const count = photos.length;

  if (count === 0) {
    return <div className={`${styles.frame} ${styles.empty}`}>No photo available</div>;
  }

  const current = index % count;
  const step = (delta) => setIndex((i) => (i + delta + count) % count);

  return (
    <div className={styles.frame}>
      <img
        className={styles.photo}
        src={photos[current]}
        alt={count > 1 ? `${title} (photo ${current + 1} of ${count})` : title}
      />

      {count > 1 && (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => step(-1)}
            aria-label={`Previous photo of ${title}`}
          >
            <img src={arrowIcon} width="64" height="64" alt="" />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            onClick={() => step(1)}
            aria-label={`Next photo of ${title}`}
          >
            <img src={arrowIcon} width="64" height="64" alt="" />
          </button>
        </div>
      )}
    </div>
  );
};

export default CompareImageCarousel;
