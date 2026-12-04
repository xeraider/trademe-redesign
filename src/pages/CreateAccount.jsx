import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import useAuth from '../hooks/useAuth.js';
import styles from '../styles/Login.module.css';

const CreateAccount = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const requestedReturnTo = location.state?.returnTo;
  const returnTo =
    typeof requestedReturnTo === 'string' &&
    (requestedReturnTo.startsWith('/listings/') ||
      /^\/comparisons(\?ids=[^#\\]*)?$/.test(requestedReturnTo)) &&
    !requestedReturnTo.includes('\\')
      ? requestedReturnTo
      : '/';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError('');
    if (password !== confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register(email.trim(), password);
      setPassword('');
      setConfirmPassword('');
      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create your account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/login">
          <span aria-hidden="true">{'\u2039'}</span>
          &nbsp;Back to log in
        </Link>
      </nav>

      <section className={styles.panel} aria-labelledby="signup-heading">
        <h1 id="signup-heading">Create an account</h1>
        <p className={styles.description}>
          Create a Trade Me account to bid, buy and make offers.
        </p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isSubmitting}
              required
            />
          </label>

          <label className={styles.field}>
            <span>Password</span>
            <span className={styles.passwordInput}>
              <input
                type={passwordVisible ? 'text' : 'password'}
                name="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
                required
              />
              <button
                type="button"
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                aria-pressed={passwordVisible}
                onClick={() => setPasswordVisible((visible) => !visible)}
              >
                {passwordVisible ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          <label className={styles.field}>
            <span>Confirm your password</span>
            <span className={styles.passwordInput}>
              <input
                type={confirmPasswordVisible ? 'text' : 'password'}
                name="confirmPassword"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={isSubmitting}
                required
              />
              <button
                type="button"
                aria-label={confirmPasswordVisible ? 'Hide confirmation' : 'Show confirmation'}
                aria-pressed={confirmPasswordVisible}
                onClick={() => setConfirmPasswordVisible((visible) => !visible)}
              >
                {confirmPasswordVisible ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          {error && <p className={styles.errorMessage} role="alert">{error}</p>}

          <button className={styles.primaryButton} type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className={styles.divider} aria-label="Already have an account?">
          <span />
          <p>Already have an account?</p>
          <span />
        </div>

        <Link className={styles.secondaryButton} to="/login" state={{ returnTo }}>
          Log in
        </Link>
      </section>
    </main>
  );
};

export default CreateAccount;
