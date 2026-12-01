// Home & living page (Dan): Figma screen 01 (mobile 13:8877, desktop 69:7563).
// The header (Navbar) and Footer are rendered globally in App.jsx.
// Listing cards belong to Sanzhar and are placeholders here.
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import SearchBar from '../components/HomeAndLiving/SearchBar.jsx';
import SearchOverlay from '../components/HomeAndLiving/SearchOverlay.jsx';
import CategoryOverlay from '../components/HomeAndLiving/CategoryOverlay.jsx';
import CategoryOption from '../components/HomeAndLiving/CategoryOption.jsx';
import Placeholder from '../components/HomeAndLiving/Placeholder.jsx';
import { getCategories, getFeaturedListings } from '../services/HomeAndLiving/homeLivingApi.js';
import { ALL_HOME_LIVING } from '../services/HomeAndLiving/mockData.js';
import chevronDown from '../assets/HomeAndLiving/icon-chevron-down.svg';

import styles from '../styles/HomeAndLiving.module.css';

const LOUNGE_SLUG = 'lounge-dining-hall';

const HomeAndLiving = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [selected, setSelected] = useState(ALL_HOME_LIVING);
  // null | 'search' | 'categories' | 'lounge'
  const [openOverlay, setOpenOverlay] = useState(null);

  useEffect(() => {
    getCategories().then(setCategories);
    getFeaturedListings().then(setListings);
  }, []);

  const closeOverlay = useCallback(() => setOpenOverlay(null), []);

  // Category results pages (screens 02–10) belong to teammates.
  // TODO: confirm the route and query params with Sanzhar (/listings).
  const goToCategory = (category) => {
    setSelected(category);
    setOpenOverlay(null);
    navigate(`/listings?category=${encodeURIComponent(category.slug)}`);
  };

  // Screen 12 choice
  const onTopLevelSelect = (category) => {
    if (category.slug === ALL_HOME_LIVING.slug) {
      setSelected(ALL_HOME_LIVING);
      setOpenOverlay(null);
    } else if (category.slug === LOUNGE_SLUG) {
      setOpenOverlay('lounge'); // opens screen 13
    } else {
      goToCategory(category);
    }
  };

  const lounge = categories.find((c) => c.slug === LOUNGE_SLUG);

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <Link to="/" className={styles.back}>
          ‹&nbsp;&nbsp;Back to home
        </Link>

        <h1 className={styles.title}>Home &amp; living</h1>
        <p className={styles.subtitle}>Find furniture and essentials for your home.</p>

        <SearchBar onClick={() => setOpenOverlay('search')} />

        {/* Mobile: dropdown that opens screen 12 */}
        <div className={styles.browseMobile}>
          <span className={styles.browseLabel} id="browse-categories-label">
            Browse categories
          </span>
          <button
            type="button"
            className={styles.select}
            aria-haspopup="dialog"
            aria-labelledby="browse-categories-label browse-categories-value"
            onClick={() => setOpenOverlay('categories')}
          >
            <span id="browse-categories-value" className={styles.selectValue}>
              {selected.label}
            </span>
            <img src={chevronDown} width="16" height="16" alt="" />
          </button>
        </div>

        <div className={styles.columns}>
          {/* Desktop: sidebar card with the same choices as screen 12 */}
          <aside className={styles.sidebar} aria-labelledby="sidebar-categories-title">
            <h2 id="sidebar-categories-title" className={styles.sidebarTitle}>
              Browse categories
            </h2>
            {categories.map((c) => (
              <CategoryOption
                key={c.slug}
                label={c.label}
                selected={c.slug === selected.slug}
                onClick={() => onTopLevelSelect(c)}
              />
            ))}
            <button
              type="button"
              className={styles.outlineButton}
              aria-haspopup="dialog"
              onClick={() => setOpenOverlay('categories')}
            >
              Choose category
            </button>
          </aside>

          <section className={styles.listings} aria-labelledby="furniture-title">
            <h2 id="furniture-title" className={styles.sectionTitle}>
              Furniture to get you started
            </h2>
            <ul className={styles.grid}>
              {listings.map((listing) => (
                <li key={listing.id}>
                  {/* TODO: swap for the shared ListingCard once it exists, passing `listing.listing` */}
                  <Placeholder label="Listing card — owned by Sanzhar">
                    <span>{listing.title}</span>
                    <span>{listing.price}</span>
                    <span>{listing.location}</span>
                    <span>{listing.closing}</span>
                    {listing.href && <Link to={listing.href}>View listing</Link>}
                  </Placeholder>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>


      {openOverlay === 'search' && <SearchOverlay onClose={closeOverlay} />}

      {openOverlay === 'categories' && (
        <CategoryOverlay
          title="Home & living"
          options={categories}
          selectedSlug={selected.slug}
          onSelect={onTopLevelSelect}
          onClose={closeOverlay}
        />
      )}

      {openOverlay === 'lounge' && lounge && (
        <CategoryOverlay
          title={lounge.label}
          options={lounge.children}
          selectedSlug={selected.slug}
          onSelect={goToCategory}
          onClose={closeOverlay}
        />
      )}
    </main>
  );
};

export default HomeAndLiving;
