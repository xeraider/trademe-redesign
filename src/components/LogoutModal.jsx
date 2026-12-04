import { createPortal } from "react-dom";
import styles from "../styles/LogoutModal.module.css";

export default function LogoutModal({ status }) {
    return createPortal(
        <div className={styles.backdrop}>
            <div className={styles.modal} role="dialog" aria-modal="true">
                <div role="status">
                    {status === "loading" && (
                        <>
                            <div className={styles.spinner} />
                            <h2>Signing you out...</h2>
                            <p>Please wait a moment.</p>
                        </>
                    )}

                    {status === "success" && (
                        <>
                            <div className={styles.successIcon}>✓</div>
                            <h2>You've been signed out.</h2>
                            <p>See you next time!</p>
                        </>
                    )}

                    {status === "error" && (
                        <>
                            <div className={styles.errorIcon}>!</div>
                            <h2>Unable to sign out.</h2>
                            <p>Please try again.</p>
                        </>
                    )}
                </div>
            </div>
        </div>,
        document.body,
    );
}
