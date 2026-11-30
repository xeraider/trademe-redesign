// Figma screens 12 and 13: category pickers.
//   12: Home & living        (mobile 13:9088, desktop 69:7862)
//   13: Lounge, dining & hall (mobile 13:9100, desktop 69:7874)
// It only renders data. The page decides what each choice does.
import Overlay from './Overlay.jsx';
import CategoryOption from './CategoryOption.jsx';
import styles from '../../styles/HomeAndLiving/CategoryOverlay.module.css';

const CategoryOverlay = ({ title, options, selectedSlug, onSelect, onClose }) => (
  <Overlay title={title} onClose={onClose}>
    <ul className={styles.list}>
      {options.map((option) => (
        <li key={option.label}>
          <CategoryOption
            label={option.label}
            selected={option.slug === selectedSlug}
            onClick={() => onSelect(option)}
          />
        </li>
      ))}
    </ul>
  </Overlay>
);

export default CategoryOverlay;
