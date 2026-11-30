import { Link } from 'react-router-dom';
import styles from '../styles/Navbar.module.css';

const Navbar = () => {
  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <Link className={styles.brand} to="/" aria-label="Trade Me home">
          <img src="/assets/trademe-logo.png" alt="Trade Me" />
        </Link>
        <nav className={styles.accountNav} aria-label="Account">
          <button className={styles.watchlist} type="button">Watchlist</button>
          <button className={styles.accountButton} type="button">Log in</button>
          <button className={styles.accountButton} type="button">Sign up</button>
        </nav>
      </div>
      <nav className={styles.categoryNav} aria-label="Category navigation">
        <Link to="/home-and-living">Home &amp; living</Link>
        <span>Lounge, dining &amp; hall</span>
        <span>Lounge suites</span>
      </nav>
    </header>
  );
};

export default Navbar;
