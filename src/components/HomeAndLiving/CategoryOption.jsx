// A single category row with a "next" chevron (Figma component 13:1042).
import chevronRight from '../../assets/HomeAndLiving/icon-chevron-right.svg';
import styles from '../../styles/HomeAndLiving/CategoryOption.module.css';

const CategoryOption = ({ label, onClick, selected = false, className = '' }) => (
  <button
    type="button"
    className={`${styles.option} ${className}`.trim()}
    aria-current={selected ? 'true' : undefined}
    onClick={onClick}
  >
    <span className={styles.label}>{label}</span>
    <img className={styles.chevron} src={chevronRight} width="20" height="20" alt="" />
  </button>
);

export default CategoryOption;
