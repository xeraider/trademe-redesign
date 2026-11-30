// Figma screen 11: Search Trade Me overlay (mobile 13:9076, desktop 69:7850).
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Overlay from './Overlay.jsx';
import SearchBar from './SearchBar.jsx';
import CategoryOption from './CategoryOption.jsx';
import { getRecentSearches, searchCategories } from '../../services/HomeAndLiving/homeLivingApi.js';
import styles from '../../styles/HomeAndLiving/SearchOverlay.module.css';

const SearchOverlay = ({ onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    getRecentSearches().then(setRecent);
  }, []);

  useEffect(() => {
    let cancelled = false;
    searchCategories(query).then((result) => {
      if (!cancelled) setMatches(result);
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  // Results pages (screens 02–10) belong to teammates.
  // TODO: confirm the route and query params with Sanzhar (/listings).
  const goToSearch = (q) => navigate(`/listings?q=${encodeURIComponent(q)}`);
  const goToCategory = (slug) => {
    if (slug === 'home-living') {
      onClose(); // already on Home & living
      return;
    }
    navigate(`/listings?category=${encodeURIComponent(slug)}`);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) goToSearch(query.trim());
  };

  return (
    <Overlay title="Search Trade Me" onClose={onClose}>
      <form role="search" onSubmit={onSubmit}>
        <SearchBar value={query} onChange={setQuery} label="Search Trade Me" />
      </form>

      {matches.length > 0 && (
        <section aria-label="Matching categories" className={styles.group}>
          <h3 className={styles.groupTitle}>Matching categories</h3>
          {matches.map((c) => (
            <CategoryOption key={c.slug} label={c.label} onClick={() => goToCategory(c.slug)} />
          ))}
        </section>
      )}

      {recent.length > 0 && (
        <section aria-label="Recent search" className={styles.group}>
          <h3 className={styles.groupTitle}>Recent search</h3>
          {recent.map((term) => (
            <CategoryOption key={term} label={term} onClick={() => goToSearch(term)} />
          ))}
        </section>
      )}
    </Overlay>
  );
};

export default SearchOverlay;
