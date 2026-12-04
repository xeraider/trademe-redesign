
import { useState } from "react";

import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import useAuth from "../hooks/useAuth.js";
import useBottomSheet from "../hooks/useBottomSheet.js";

import styles from "../styles/Login.module.css";

// ==========================================
// Mobile Login Bottom Sheet
// ==========================================

function LoginSheet({
    children,
    onClose,
    isSubmitting
}) {

    const {
        dialogRef,
        requestClose,
        dialogHandlers,
        handleHandlers
    } = useBottomSheet({
        onClose,
        disabled: isSubmitting
    });

    return (
        <dialog
            ref={dialogRef}
            className={styles.loginSheet}
            aria-labelledby="login-heading"
            {...dialogHandlers}
        >

            <div
                className={styles.sheetHandle}
                aria-hidden="true"
                {...handleHandlers}
            >
                <span />
            </div>

            <button
                type="button"
                className={styles.sheetClose}
                aria-label="Close login"
                onClick={requestClose}
                disabled={isSubmitting}
            >
                {"\u00D7"}
            </button>

            {children}

        </dialog>
    );
}

// ==========================================
// Shared Login Form
// ==========================================

const Login = ({ asSheet = false }) => {

    const navigate = useNavigate();
    const location = useLocation();

    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [passwordVisible, setPasswordVisible] =
        useState(false);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    // Validate the return destination

    const requestedReturnTo = location.state?.returnTo;

    const returnTo =
        typeof requestedReturnTo === "string" &&
        (
            /^\/listings\/[^/?#\\]+$/.test(requestedReturnTo) ||
            /^\/comparisons(\?ids=[^#\\]*)?$/.test(requestedReturnTo) ||
            requestedReturnTo === "/watchlist"
        )
            ? requestedReturnTo
            : "/";

    // Close mobile bottom sheet

    const handleClose = () => {

        if (isSubmitting) return;

        navigate(returnTo, {
            replace: true
        });
    };

    // Submit login form using shared authentication

    const handleLogin = async (event) => {

        event.preventDefault();

        if (isSubmitting) return;

        setError("");
        setIsSubmitting(true);

        try {

            await login(email.trim(), password);

            setPassword("");

            navigate(returnTo, {
                replace: true
            });

        } catch (err) {

            setError(
                err.message || "Unable to log in"
            );

        } finally {

            setIsSubmitting(false);

        }
    };

    // Shared content used by desktop and mobile

    const loginContent = (

        <section
            className={styles.panel}
            aria-labelledby="login-heading"
        >

            <h1 id="login-heading">
                Log in
            </h1>

            <p className={styles.description}>
                You need a Trade Me account to bid,
                buy or make an offer.
            </p>

            <form
                className={styles.form}
                onSubmit={handleLogin}
            >

                {/* Email */}

                <label className={styles.field}>

                    <span>Email</span>

                    <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(event) =>
                            setEmail(event.target.value)
                        }
                        disabled={isSubmitting}
                        required
                    />

                </label>

                {/* Password */}

                <label className={styles.field}>

                    <span>Password</span>

                    <span className={styles.passwordInput}>

                        <input
                            type={
                                passwordVisible
                                    ? "text"
                                    : "password"
                            }
                            name="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            disabled={isSubmitting}
                            required
                        />

                        <button
                            type="button"
                            aria-label={
                                passwordVisible
                                    ? "Hide password"
                                    : "Show password"
                            }
                            aria-pressed={passwordVisible}
                            onClick={() =>
                                setPasswordVisible(
                                    (visible) => !visible
                                )
                            }
                            disabled={isSubmitting}
                        >
                            {passwordVisible
                                ? "Hide"
                                : "Show"}
                        </button>

                    </span>

                </label>

                {/* Authentication error */}

                {error && (

                    <p
                        className={styles.errorMessage}
                        role="alert"
                    >
                        {error}
                    </p>

                )}

                {/* Forgot password */}

                <button
                    className={styles.forgotPassword}
                    type="button"
                    disabled={isSubmitting}
                >
                    Forgot your password?
                </button>

                {/* Submit login */}

                <button
                    className={styles.primaryButton}
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? "Logging in..."
                        : "Log in and continue"}
                </button>

            </form>

            {/* Registration divider */}

            <div
                className={styles.divider}
                aria-label="New to Trade Me?"
            >

                <span />

                <p>New to Trade Me?</p>

                <span />

            </div>

            <Link
                className={styles.secondaryButton}
                to="/signup"
                state={{ returnTo }}
                aria-disabled={isSubmitting}
                onClick={(event) => {
                    if (isSubmitting) {
                        event.preventDefault();
                    }
                }}
            >
                Create an account
            </Link>

        </section>

    );

    // ==========================================
    // Mobile Bottom Sheet
    // ==========================================

    if (asSheet) {

        return (
            <LoginSheet
                onClose={handleClose}
                isSubmitting={isSubmitting}
            >
                {loginContent}
            </LoginSheet>
        );

    }

    // ==========================================
    // Existing Login Page
    // ==========================================

    return (
        <main className={styles.page}>

            <nav
                className={styles.breadcrumb}
                aria-label="Breadcrumb"
            >

                <Link to={returnTo}>

                    <span aria-hidden="true">
                        {"\u2039"}
                    </span>

                    &nbsp;

                    {returnTo === "/"
                        ? "Back to home"
                        : returnTo === "/watchlist"
                            ? "Back to watchlist"
                            : returnTo.startsWith("/comparisons")
                                ? "Back to comparisons"
                                : "Back to listing"}

                </Link>

            </nav>

            {loginContent}

        </main>
    );
};

export default Login;
