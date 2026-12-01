// Empty compare list card: Figma 13:16753 (mobile) / 13:16805 (desktop).
import { Link } from 'react-router-dom';

import scaleIcon from '../../assets/Comparisons/icon-scale-balanced.svg';
import styles from '../../styles/Comparisons/EmptyCompare.module.css';

const EmptyCompare = () => (
  <section className={styles.wrapper} aria-labelledby="empty-compare-title">
    <div className={styles.card}>
      <img src={scaleIcon} width="92" height="92" alt="" />
      <h2 id="empty-compare-title" className={styles.title}>
        Your compare list is Empty!
      </h2>
      <Link to="/listings" className={styles.button}>
        Add listings to compare
      </Link>
    </div>
  </section>
);

export default EmptyCompare;
