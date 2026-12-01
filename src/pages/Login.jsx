import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "../styles/Login.module.css";

const Login = () => {
    const [passwordVisible, setPasswordVisible] = useState(false);

    return (
        <main className={styles.page}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                <Link to="/">
                    <span aria-hidden="true">{"\u2039"}</span>&nbsp; Back to
                    home
                </Link>
            </nav>

            <section className={styles.panel} aria-labelledby="login-heading">
                <h1 id="login-heading">Log in</h1>
                <p className={styles.description}>
                    You need a Trade Me account to bid, buy or make an offer.
                </p>

                <form
                    className={styles.form}
                    onSubmit={(event) => event.preventDefault()}
                >
                    <label className={styles.field}>
                        <span>Email</span>
                        <input
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Password</span>
                        <span className={styles.passwordInput}>
                            <input
                                type={passwordVisible ? "text" : "password"}
                                autoComplete="current-password"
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
                                    setPasswordVisible((visible) => !visible)
                                }
                            >
                                {passwordVisible ? "Hide" : "Show"}
                            </button>
                        </span>
                    </label>

                    <button className={styles.forgotPassword} type="button">
                        Forgot your password?
                    </button>

                    <button className={styles.primaryButton} type="submit">
                        Log in and continue
                    </button>
                </form>

                <div className={styles.divider} aria-label="New to Trade Me?">
                    <span />
                    <p>New to Trade Me?</p>
                    <span />
                </div>

                <button className={styles.secondaryButton} type="button">
                    Create an account
                </button>
            </section>
        </main>
    );
};

export default Login;
