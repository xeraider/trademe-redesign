// Dismissible announcement bar: Figma 13:16794/13:16798/13:16799 (mobile)
// and 13:16813/13:16815/13:16832 (desktop). Close button is "Icon button / Close" (13:589).
import closeButtonIcon from '../../assets/Comparisons/icon-button-close.svg';
import styles from '../../styles/Comparisons/AnnouncementBanner.module.css';

const AnnouncementBanner = ({ message, onClose }) => (
  <aside className={styles.banner} aria-label="Announcement">
    <p className={styles.message}>{message}</p>
    <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
      <img className={styles.icon} src={closeButtonIcon} width="40" height="40" alt="" />
    </button>
  </aside>
);

export default AnnouncementBanner;
