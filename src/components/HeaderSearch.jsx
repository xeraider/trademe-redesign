// Shared header search: "Search for anything" (Dan).
// Figma: Home & living screen 01 header. Mobile I13:8878;87:3307, desktop I69:7564;9770:4511.
//
// placement="inline": desktop, sits in the header top bar between the logo and account nav.
// placement="row":    mobile, a full-width row under the top bar.
// The Navbar renders both, and this component's CSS shows the right one per screen size.
//
// TODO: "type to search" suggestions dropdown under the bar (the UX designer is
// designing it; suggestions as you type, no pop-up overlay). Reuse
// searchCategories() from src/services/HomeAndLiving/homeLivingApi.js for the data.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/HeaderSearch.module.css';

const HeaderSearch = ({ placement = 'inline' }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    // TODO: confirm the results route and params with Sanzhar (/listings)
    navigate(`/listings?q=${encodeURIComponent(q)}`);
  };

  return (
    <form
      role="search"
      className={`${styles.search} ${styles[placement]}`}
      onSubmit={onSubmit}
    >
      <input
        className={styles.input}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for anything"
        aria-label="Search Trade Me"
        autoComplete="off"
      />
      <button type="submit" className={styles.button} aria-label="Search">
        <span className={styles.buttonText}>Search</span>
        <img className={styles.buttonIcon} src="/assets/search-white.svg" width="15" height="15" alt="" />
      </button>
    </form>
  );
};

export default HeaderSearch;
