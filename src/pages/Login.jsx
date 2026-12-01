
import { useState } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import styles from "../styles/Login.module.css";

const Login = () => {

    const navigate = useNavigate();
    const location = useLocation();

    // Form states

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [passwordVisible, setPasswordVisible] =
        useState(false);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    // Return to original listing after login

    const requestedReturnTo = location.state?.returnTo;

    const returnTo =
        typeof requestedReturnTo === "string" &&
        requestedReturnTo.startsWith("/listings/") &&
        !requestedReturnTo.includes("\\")
            ? requestedReturnTo
            : "/";

    // Submit login form to Backend

    const handleLogin = async (event) => {

        event.preventDefault();

        if (isSubmitting) return;

        setError("");
        setIsSubmitting(true);

        try {

            const response = await fetch(
                "/api/auth/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    credentials: "same-origin",

                    body: JSON.stringify({
                        email: email.trim(),
                        password: password
                    })
                }
            );

            const data = await response.json();

            // Handle authentication errors

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.message ||
                    "Unable to log in"
                );
            }

            // Clear password after successful login

            setPassword("");

            // Return user to original page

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

    return (
        <main className={styles.page}>

            {/* Breadcrumb */}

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
                        : "Back to listing"}

                </Link>

            </nav>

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

                {/* Login form */}

                <form
                    className={styles.form}
                    onSubmit={handleLogin}
                >

                    {/* Email field */}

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

                    {/* Password field */}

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
                                    setPassword(
                                        event.target.value
                                    )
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
                    >
                        Forgot your password?
                    </button>

                    {/* Submit button */}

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

                <button
                    className={styles.secondaryButton}
                    type="button"
                >
                    Create an account
                </button>

            </section>

        </main>
    );
};

export default Login;
