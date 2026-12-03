
import { Link, useLocation } from "react-router-dom";
import styles from "../styles/Navbar.module.css";
import HeaderSearch from "./HeaderSearch.jsx";

const Navbar = () => {

    const { pathname } = useLocation();

    const hideSearch =
        pathname === "/" ||
        pathname.startsWith("/login");

    return (
        <header className={styles.header}>

            <div className={styles.topBar}>

                <Link
                    className={styles.brand}
                    to="/"
                    aria-label="Trade Me home"
                >
                    <img
                        src="/assets/trademe-logo.png"
                        alt="Trade Me"
                    />
                </Link>

                {!hideSearch && (
                    <HeaderSearch placement="inline" />
                )}

                <nav
                    className={styles.accountNav}
                    aria-label="Account"
                >

                    {/* Watchlist */}

                    <Link
                        className={styles.watchlist}
                        to="/watchlist"
                        aria-label="Watchlist"
                        aria-current={
                            pathname === "/watchlist"
                                ? "page"
                                : undefined
                        }
                        style={{ textDecoration: "none" }}
                    >
                        <img
                            className={styles.navIcon}
                            src="/assets/navbar-watchlist.svg"
                            alt=""
                        />

                        <span className={styles.navLabel}>
                            Watchlist
                        </span>

                    </Link>

                    {/* Login */}

                    <Link
                        className={`${styles.accountButton} ${styles.loginButton}`}
                        to="/login"
                    >
                        <img
                            className={styles.navIcon}
                            src="/assets/navbar-login.svg"
                            alt=""
                        />

                        <span className={styles.navLabel}>
                            Log in
                        </span>

                    </Link>

                    {/* Sign up */}

                    <button
                        className={`${styles.accountButton} ${styles.signupButton}`}
                        type="button"
                    >
                        <img
                            className={styles.navIcon}
                            src="/assets/navbar-signup.svg"
                            alt=""
                        />

                        <span className={styles.navLabel}>
                            Sign up
                        </span>

                    </button>

                </nav>

            </div>

            {!hideSearch && (
                <HeaderSearch placement="row" />
            )}

        </header>
    );
};

export default Navbar;
