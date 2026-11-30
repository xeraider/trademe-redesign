// Home & living search pill (Figma component 13:981).
// On the page it's a button that opens the search overlay. Inside the
// overlay (when onChange is passed) it's a real text input.
import searchIcon from '../../assets/HomeAndLiving/icon-search.svg';
import cameraIcon from '../../assets/HomeAndLiving/icon-camera.svg';
import styles from '../../styles/HomeAndLiving/SearchBar.module.css';

const Icons = {
  Search: () => (
    <span className={styles.icon}>
      <img src={searchIcon} width="20" height="20" alt="" />
    </span>
  ),
  Camera: () => (
    // TODO: photo search isn't in scope yet
    <span className={styles.icon}>
      <img src={cameraIcon} width="17.5157" height="17.9167" alt="" />
    </span>
  ),
};

const SearchBar = ({
  placeholder = 'Search Home & living',
  value,
  onChange,
  onClick,
  inputRef,
  label = 'Search Home & living',
}) => {
  if (onChange) {
    return (
      <label className={styles.bar}>
        <Icons.Search />
        <input
          ref={inputRef}
          className={styles.input}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          autoComplete="off"
        />
        <Icons.Camera />
      </label>
    );
  }

  return (
    <button type="button" className={`${styles.bar} ${styles.trigger}`} onClick={onClick}>
      <Icons.Search />
      <span className={styles.placeholder}>{placeholder}</span>
      <Icons.Camera />
    </button>
  );
};

export default SearchBar;
