import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/Home.module.css";

const categories = [
    { name: "Jobs", icon: "/assets/category-jobs.svg" },
    { name: "Property", icon: "/assets/category-property.svg" },
    { name: "Motors", icon: "/assets/category-motors.svg" },
    { name: "Marketplace", icon: "/assets/category-market.svg" },
    { name: "Service", icon: "/assets/category-service.svg" },
    { name: "Browse all", icon: "/assets/category-all.svg" },
];

function CategoryTile({ category, selected, onSelect }) {
    return (
        <button
            className={`${styles.categoryTile} ${selected ? styles.categoryTileSelected : ""}`}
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
    const [selectedCategory, setSelectedCategory] = useState("");
    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    const handleSearch = (event) => {
        event.preventDefault();
        const searchQuery = query.trim();
        if (!searchQuery) return;
        navigate(`/listings?q=${encodeURIComponent(searchQuery)}`);
    };

    return (
        <section className={styles.intro} aria-labelledby="home-heading">
            <div className={styles.introContent}>
                <h1 id="home-heading">What are you looking for today?</h1>
                <form
                    className={styles.search}
                    role="search"
                    onSubmit={handleSearch}
                >
                    <img src="/assets/search.svg" alt="" />
                    <input
                        aria-label="Search all of Trade Me"
                        placeholder="Search all of Trade Me"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    <button
                        className={styles.searchButton}
                        type="submit"
                        aria-label="Search"
                    >
                        <img src="/assets/home-search-button.svg" alt="" />
                    </button>
                </form>
                {/* <p className={styles.helperText}>Browse by category:</p> */}
                <div className={styles.categoryGrid}>
                    {categories.map((category) => (
                        <CategoryTile
                            key={category.name}
                            category={category}
                            selected={selectedCategory === category.name}
                            onSelect={() => {
                                if (category.name === "Marketplace") {
                                    navigate("/marketplace");
                                    return;
                                }

                                if (category.name === "Browse all") {
                                    navigate("/listings");
                                    return;
                                }

                                setSelectedCategory(category.name);
                            }}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HomeIntroSection;
