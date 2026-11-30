// Plain grey box that holds space for a part someone else owns.
// No design work on purpose: replace it with the owner's component when it exists.
import styles from '../../styles/HomeAndLiving/Placeholder.module.css';

const Placeholder = ({ label, children, className = '' }) => (
  <div className={`${styles.placeholder} ${className}`} role="note" aria-label={label}>
    <strong>{label}</strong>
    {children}
  </div>
);

export default Placeholder;
