import { useState } from 'react';
import styles from '../styles/Home.module.css';

const categories = [
  { name: 'Jobs', icon: '/assets/category-jobs.svg' },
  { name: 'Property', icon: '/assets/category-property.svg' },
  { name: 'Motors', icon: '/assets/category-motors.svg' },
  { name: 'Market', icon: '/assets/category-market.svg' },
  { name: 'Service', icon: '/assets/category-service.svg' },
  { name: 'Browse all', icon: '/assets/category-all.svg' },
];

function CategoryTile({ category, selected, onSelect }) {
  return (
    <button
      className={`${styles.categoryTile} ${selected ? styles.categoryTileSelected : ''}`}
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
    >
      <img src={category.icon} alt="" />
      <span>{category.name}</span>
    </button>
  );
}

const HomeIntroSection = () => {
  const [selectedCategory, setSelectedCategory] = useState('');

  return (
    <section className={styles.intro} aria-labelledby="home-heading">
      <div className={styles.introContent}>
        <h1 id="home-heading">What are you looking for today?</h1>
        <form className={styles.search} onSubmit={(event) => event.preventDefault()}>
          <img src="/assets/search.svg" alt="" />
          <input aria-label="Search all of Trade Me" placeholder="Search all of Trade Me" />
        </form>
        <p className={styles.helperText}>
          Pick one and we will tailor you to a new home page. You can go back at any time.
        </p>
        <div className={styles.categoryGrid}>
          {categories.map((category) => (
            <CategoryTile
              key={category.name}
              category={category}
              selected={selectedCategory === category.name}
              onSelect={() => setSelectedCategory(category.name)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeIntroSection;
