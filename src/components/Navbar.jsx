import { Link, useLocation } from 'react-router-dom';
import styles from '../styles/Navbar.module.css';
import HeaderSearch from './HeaderSearch.jsx';

const Navbar = () => {
  const { pathname } = useLocation();
  const hideSearch = pathname === '/' || pathname.startsWith('/login');

  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <Link className={styles.brand} to="/" aria-label="Trade Me home">
          <img src="/assets/trademe-logo.png" alt="Trade Me" />
        </Link>
        {!hideSearch && <HeaderSearch placement="inline" />}
        <nav className={styles.accountNav} aria-label="Account">
          <button className={styles.watchlist} type="button">
            <img className={styles.navIcon} src="/assets/navbar-watchlist.svg" alt="" />
            <span className={styles.navLabel}>Watchlist</span>
          </button>
          <button className={`${styles.accountButton} ${styles.loginButton}`} type="button">
            <img className={styles.navIcon} src="/assets/navbar-login.svg" alt="" />
            <span className={styles.navLabel}>Log in</span>
          </button>
          <button className={`${styles.accountButton} ${styles.signupButton}`} type="button">
            <img className={styles.navIcon} src="/assets/navbar-signup.svg" alt="" />
            <span className={styles.navLabel}>Sign up</span>
          </button>
        </nav>
      </div>
      {!hideSearch && <HeaderSearch placement="row" />}
      <nav className={styles.categoryNav} aria-label="Category navigation">
        <Link to="/home-and-living">Home &amp; living</Link>
        <span>Lounge, dining &amp; hall</span>
        <span>Lounge suites</span>
      </nav>
    </header>
  );
};

export default Navbar;
