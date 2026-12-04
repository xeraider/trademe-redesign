import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Breadcrumb from "../components/Breadcrumb.jsx";
import ComparePanel from "../components/ComparePanel.jsx";
import CompareTray from "../components/CompareTray.jsx";
import PopularAuctionsSection from "../components/PopularAuctionsSection.jsx";
import useCompare from "../hooks/useCompare.js";
import usePopularAuctions from "../hooks/usePopularAuctions.js";
import styles from "../styles/Marketplace.module.css";

const categories = [
    { label: "Home and living", value: "home-and-living" },
    { label: "Gaming", value: "gaming" },
    { label: "Antiques & collectables", value: "antiques-and-collectables" },
    { label: "Books", value: "books" },
    { label: "Crafts", value: "crafts" },
];

const Marketplace = () => {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("");
    const [categoryOpen, setCategoryOpen] = useState(false);
    const categoryDropdownRef = useRef(null);
    const categoryTriggerRef = useRef(null);
    const navigate = useNavigate();
    const { auctions, loading, error } = usePopularAuctions();
    const { compareIds, toggleCompare, clearCompare } = useCompare();

    useEffect(() => {
        if (!categoryOpen) return undefined;

        const closeOnOutsideClick = (event) => {
            if (!categoryDropdownRef.current?.contains(event.target)) {
                setCategoryOpen(false);
            }
        };
        const closeOnEscape = (event) => {
            if (event.key === "Escape") {
                setCategoryOpen(false);
                categoryTriggerRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", closeOnOutsideClick);
        document.addEventListener("keydown", closeOnEscape);
        return () => {
            document.removeEventListener("pointerdown", closeOnOutsideClick);
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [categoryOpen]);

    const handleSearch = (event) => {
        event.preventDefault();
        // Home & living with no search text opens Dan's category page (approved by Tim)
        if (category === "home-and-living" && !query.trim()) {
            navigate("/home-and-living");
            return;
        }
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (category) params.set("category", category);
        const search = params.toString();
        navigate(search ? `/listings?${search}` : "/listings");
    };

    return (
        <main className={styles.page}>
            <Breadcrumb />

            <section
                className={styles.content}
                aria-labelledby="marketplace-heading"
            >
                <h1 className={styles.title} id="marketplace-heading">
                    Shop new and used items
                </h1>

                <form className={styles.searchForm} onSubmit={handleSearch}>
                    <div className={styles.field}>
                        <label
                            className={styles.fieldLabel}
                            htmlFor="marketplace-search"
                        >
                            Search items <span>(optional)</span>
                        </label>
                        <div className={styles.itemSearch}>
                            <img
                                className={styles.searchIcon}
                                src="/assets/search.svg"
                                alt=""
                            />
                            <input
                                id="marketplace-search"
                                type="search"
                                placeholder="Search here"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                            />
                            <button
                                className={styles.searchIconButton}
                                type="submit"
                                aria-label="Search marketplace"
                            >
                                <img
                                    src="/assets/home-search-button.svg"
                                    alt=""
                                />
                            </button>
                        </div>
                    </div>

                    <div className={styles.field}>
                        <p
                            className={styles.fieldLabel}
                            id="marketplace-category-label"
                        >
                            Category <span>(optional)</span>
                        </p>
                        <div
                            className={`${styles.categoryDropdown} ${categoryOpen ? styles.categoryDropdownOpen : ""}`}
                            ref={categoryDropdownRef}
                        >
                            <button
                                className={styles.categorySelect}
                                id="marketplace-category"
                                type="button"
                                ref={categoryTriggerRef}
                                aria-labelledby="marketplace-category-label"
                                aria-haspopup="listbox"
                                aria-expanded={categoryOpen}
                                aria-controls="marketplace-category-options"
                                onClick={() => setCategoryOpen((open) => !open)}
                            >
                                <span>
                                    {categories.find(
                                        (item) => item.value === category,
                                    )?.label ?? "All categories"}
                                </span>
                                <img
                                    className={
                                        categoryOpen
                                            ? styles.categoryArrowOpen
                                            : ""
                                    }
                                    src="/assets/marketplace-chevron-down.svg"
                                    alt=""
                                />
                            </button>
                            {categoryOpen && (
                                <div
                                    className={styles.categoryOptions}
                                    id="marketplace-category-options"
                                    role="listbox"
                                    aria-labelledby="marketplace-category-label"
                                >
                                    <button
                                        className={styles.categoryOption}
                                        type="button"
                                        role="option"
                                        aria-selected={category === ""}
                                        onClick={() => {
                                            setCategory("");
                                            setCategoryOpen(false);
                                            categoryTriggerRef.current?.focus();
                                        }}
                                    >
                                        All categories
                                    </button>
                                    {categories.map((item) => (
                                        <button
                                            className={styles.categoryOption}
                                            key={item.value}
                                            type="button"
                                            role="option"
                                            aria-selected={
                                                category === item.value
                                            }
                                            onClick={() => {
                                                setCategory(item.value);
                                                setCategoryOpen(false);
                                                categoryTriggerRef.current?.focus();
                                            }}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <button className={styles.searchButton} type="submit">
                        <img src="/assets/home-search-button.svg" alt="" />
                        <span>Search marketplace</span>
                    </button>
                </form>

                <div className={styles.createListing}>
                    <p>
                        <span className={styles.createListingDesktop}>
                            Want to create a listing?
                        </span>
                        <span className={styles.createListingMobile}>
                            Want to list an item:
                        </span>
                    </p>
                    <button
                        className={styles.createListingButton}
                        type="button"
                    >
                        <img src="/assets/marketplace-add.svg" alt="" />
                        <span>Create listing</span>
                    </button>
                </div>
            </section>

            <PopularAuctionsSection
                auctions={auctions}
                loading={loading}
                error={error}
                compareIds={compareIds}
                onToggleCompare={toggleCompare}
                title="Deals"
                className={styles.deals}
            />

            <ComparePanel
                auctions={auctions}
                compareIds={compareIds}
                onClear={clearCompare}
                inline
            />
            <CompareTray
                auctions={auctions}
                compareIds={compareIds}
                onClear={clearCompare}
            />
        </main>
    );
};

export default Marketplace;
