import { Link, useLocation } from "react-router-dom";
import styles from "../styles/Breadcrumb.module.css";

const home = { label: "Home", to: "/" };
const marketplace = { label: "Marketplace", to: "/marketplace" };
const listings = { label: "All listings", to: "/listings" };

const breadcrumbRoutes = {
    "/marketplace": [home, marketplace],
    "/listings": [home, listings],
    "/home-and-living": [home, marketplace, { label: "Home & living" }],
    "/watchlist": [home, { label: "Watchlist" }],
    "/comparisons": [home, { label: "Compare listings" }],
};

const Breadcrumb = ({ items: customItems } = {}) => {
    const { pathname } = useLocation();

    const items =
        customItems ??
        (pathname.startsWith("/listings/")
            ? [home, listings, { label: "Listing details" }]
            : (breadcrumbRoutes[pathname] ?? []));

    if (items.length === 0) return null;

    const currentPage = items[items.length - 1];
    const parentPage = items.length > 1 ? items[items.length - 2] : null;

    return (
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <ol className={styles.path}>
                {items.map((item, index) => {
                    const isCurrentPage = index === items.length - 1;

                    return (
                        <li className={styles.item} key={item.to ?? item.label}>
                            {isCurrentPage ? (
                                <span
                                    className={styles.current}
                                    aria-current="page"
                                >
                                    {item.label}
                                </span>
                            ) : (
                                <Link to={item.to}>{item.label}</Link>
                            )}

                            {!isCurrentPage && (
                                <span
                                    className={styles.separator}
                                    aria-hidden="true"
                                >
                                    {"\u203a"}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>

            <div className={styles.mobilePath}>
                {parentPage?.to && (
                    <Link to={parentPage.to}>
                        <span aria-hidden="true">{"\u2039"}</span>
                        &nbsp; Back to {parentPage.label}
                    </Link>
                )}

                {parentPage && (
                    <span className={styles.mobileSeparator} aria-hidden="true">
                        {"\u203a"}
                    </span>
                )}

                <span className={styles.current} aria-current="page">
                    {currentPage.label}
                </span>
            </div>
        </nav>
    );
};

export default Breadcrumb;
