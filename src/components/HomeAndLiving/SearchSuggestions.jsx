// Header search "type to search" dropdown (Dan).
// Figma Prototype page: 11A (469:12575) before typing, 11B (469:12592) while typing.
// Rendered by HeaderSearch under the mobile search row.
import { useEffect, useState } from 'react';
import CategoryOption from './CategoryOption.jsx';
import {
  getRecentSearches,
  getSuggestedSearches,
  searchCategories,
} from '../../services/HomeAndLiving/homeLivingApi.js';
import styles from '../../styles/HomeAndLiving/SearchSuggestions.module.css';

const SearchSuggestions = ({ id, query, onSearch, onCategory }) => {
  const q = query.trim();
  const [suggested, setSuggested] = useState([]);
  const [recent, setRecent] = useState([]);
  const [category, setCategory] = useState(null);

  useEffect(() => {
    getSuggestedSearches().then(setSuggested);
    getRecentSearches().then(setRecent);
  }, []);

  useEffect(() => {
    let cancelled = false;
    searchCategories(q).then((matches) => {
      if (cancelled) return;
      // Skip the "Home & living" entry: the design shows the closest sub-category
      setCategory(matches.find((c) => c.slug !== 'home-living') ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [q]);

  // Prefer a recent search that contains the query; fall back to the latest one
  const lower = q.toLowerCase();
  const recentTerm = recent.find((t) => t.toLowerCase().includes(lower)) ?? recent[0];

  const groups = q
    ? [
        { title: 'Search all of Trade Me', items: [{ label: q, onClick: () => onSearch(q) }] },
        category && {
          title: 'Matching category',
          items: [{ label: category.label, onClick: () => onCategory(category.slug) }],
        },
        recentTerm && {
          title: 'Recent search',
          items: [{ label: recentTerm, onClick: () => onSearch(recentTerm) }],
        },
      ].filter(Boolean)
    : [
        {
          title: 'Suggested search',
          items: suggested.map((term) => ({ label: term, onClick: () => onSearch(term) })),
        },
      ].filter((g) => g.items.length > 0);

  if (groups.length === 0) return null;

  return (
    <div id={id} className={styles.panel} role="region" aria-label="Search suggestions">
      {groups.map((group) => (
        <section key={group.title} className={styles.group}>
          <h3 className={styles.title}>{group.title}</h3>
          {group.items.map((item) => (
            <CategoryOption
              key={item.label}
              className={styles.row}
              label={item.label}
              onClick={item.onClick}
            />
          ))}
        </section>
      ))}
    </div>
  );
};

export default SearchSuggestions;
