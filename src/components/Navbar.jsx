import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import styles from "../styles/Navbar.module.css";
import HeaderSearch from "./HeaderSearch.jsx";
import LogoutModal from "./LogoutModal";

const Navbar = () => {
    const { pathname } = useLocation();
    const { user, isLoading, logout } = useAuth();

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");
    const [logoutStatus, setLogoutStatus] = useState(null);

    const hideSearch =
        pathname === "/" ||
        pathname.startsWith("/login") ||
        pathname.startsWith("/signup");

    const handleLogout = async () => {
        if (isLoggingOut) return;

        setLogoutError("");
        setIsLoggingOut(true);
        setLogoutStatus("loading");

        try {
            await Promise.all([
                logout(),
                new Promise((resolve) => setTimeout(resolve, 800)),
            ]);

            setLogoutStatus("success");
        } catch (error) {
            setLogoutError(error.message || "Unable to log out.");
            setLogoutStatus("error");
        } finally {
            setIsLoggingOut(false);

            setTimeout(() => {
                setLogoutStatus(null);
            }, 1500);
        }
    };

    return (
        <header className={styles.header}>
            <div className={styles.topBar}>
                <Link
                    className={styles.brand}
                    to="/"
                    aria-label="Trade Me home"
                >
                    <img src="/assets/trademe-logo.png" alt="Trade Me" />
                </Link>

                {!hideSearch && <HeaderSearch placement="inline" />}

                <nav className={styles.accountNav} aria-label="Account">
                    {!isLoading && user && (
                        <Link
                            className={styles.watchlist}
                            to="/watchlist"
                            aria-label="Watchlist"
                            aria-current={
                                pathname === "/watchlist" ? "page" : undefined
                            }
                        >
                            <img
                                className={styles.navIcon}
                                src="/assets/navbar-watchlist.svg"
                                alt=""
                            />
                            <span className={styles.navLabel}>Watchlist</span>
                        </Link>
                    )}

                    {!isLoading &&
                        (user ? (
                            <button
                                className={`${styles.accountButton} ${styles.loginButton}`}
                                type="button"
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                            >
                                <img
                                    className={styles.navIcon}
                                    src="/assets/navbar-logout.svg"
                                    alt=""
                                />
                                <span className={styles.navLabel}>
                                    {isLoggingOut
                                        ? "Logging out..."
                                        : "Log out"}
                                </span>
                            </button>
                        ) : (
                            <>
                                <Link
                                    className={`${styles.accountButton} ${styles.signupButton}`}
                                    to="/signup"
                                >
                                    <img
                                        className={styles.navIcon}
                                        src="/assets/navbar-signup.svg"
                                        alt=""
                                    />
                                    <span className={styles.navLabel}>
                                        Sign up
                                    </span>
                                </Link>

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
                            </>
                        ))}

                    {logoutError && (
                        <span className={styles.logoutError} role="alert">
                            {logoutError}
                        </span>
                    )}
                </nav>
            </div>

            {!hideSearch && <HeaderSearch placement="row" />}

            {logoutStatus && <LogoutModal status={logoutStatus} />}
        </header>
    );
};

export default Navbar;
