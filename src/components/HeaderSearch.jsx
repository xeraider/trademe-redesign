// Shared header search: "Search for anything" (Dan).
// Figma: Home & living screen 01 header. Mobile I13:8878;87:3307, desktop I69:7564;9770:4511.
// Type-to-search dropdown (mobile): Prototype page 11A (469:12575) and 11B (469:12592).
//
// placement="inline": desktop, sits in the header top bar between the logo and account nav.
// placement="row":    mobile, a full-width row under the top bar.
// The Navbar renders both, and this component's CSS shows the right one per screen size.
//
// Both placements show the suggestions dropdown. Figma only has the mobile frames,
// so desktop reuses the same panel at the bar's width (TODO: check with UX).
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchSuggestions from './HomeAndLiving/SearchSuggestions.jsx';
import styles from '../styles/HeaderSearch.module.css';

const HeaderSearch = ({ placement = 'inline' }) => {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const inputRef = useRef(null);
  const panelId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  // Close the dropdown on a tap or click outside the search
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!formRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [open]);

  const finish = (url) => {
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
    navigate(url);
  };

  // TODO: confirm the results route and params with Sanzhar (/listings)
  const goToSearch = (term) => finish(`/listings?q=${encodeURIComponent(term)}`);
  const goToCategory = (slug) => finish(`/listings?category=${encodeURIComponent(slug)}`);

  const onSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) goToSearch(q);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && open) {
      // Stop the browser's own "clear on Esc" for search inputs, which would reopen the panel
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  };

  // Tabbing out of the search closes the dropdown
  const onBlur = (e) => {
    if (e.relatedTarget && !formRef.current?.contains(e.relatedTarget)) setOpen(false);
  };

  const clear = () => {
    setQuery('');
    inputRef.current?.focus();
  };


  return (
    <form
      ref={formRef}
      role="search"
      className={`${styles.search} ${styles[placement]} ${open ? styles.open : ''}`}
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
    >
      <input
        ref={inputRef}
        className={styles.input}
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        placeholder="Search for anything"
        aria-label="Search Trade Me"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        autoComplete="off"
      />
      {open && query && (
        <button type="button" className={styles.clear} onClick={clear} aria-label="Clear search">
          ×
        </button>
      )}
      <button type="submit" className={styles.button} aria-label="Search">
        <span className={styles.buttonText}>Search</span>
        <img className={styles.buttonIcon} src="/assets/search-white.svg" width="15" height="15" alt="" />
      </button>

      {open && (
        <SearchSuggestions
          id={panelId}
          query={query}
          onSearch={goToSearch}
          onCategory={goToCategory}
        />
      )}
    </form>
  );
};

export default HeaderSearch;
