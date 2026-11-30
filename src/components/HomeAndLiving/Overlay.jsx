// Shared dialog shell for the Home & living overlays (Figma screens 11–13).
import { useEffect, useId, useRef } from 'react';
import styles from '../../styles/HomeAndLiving/Overlay.module.css';

const Overlay = ({ title, onClose, children }) => {
  const titleId = useId();
  const panelRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    // Move focus into the dialog, and put it back where it was on close.
    const previouslyFocused = document.activeElement;
    const firstFocusable = panelRef.current?.querySelector(
      'input, button:not([data-close])',
    );
    (firstFocusable ?? panelRef.current)?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <div className={styles.root}>
      <button
        type="button"
        className={styles.scrim}
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button
            type="button"
            className={styles.close}
            aria-label="Close"
            data-close
            onClick={onClose}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Overlay;
