import ComparePanel from "../components/ComparePanel.jsx";
import CompareTray from "../components/CompareTray.jsx";
import HomeIntroSection from "../components/HomeIntroSection.jsx";
import PopularAuctionsSection from "../components/PopularAuctionsSection.jsx";
import useCompare from "../hooks/useCompare.js";
import usePopularAuctions from "../hooks/usePopularAuctions.js";
import styles from "../styles/Home.module.css";

const Home = () => {
    const { auctions, loading, error } = usePopularAuctions();
    const { compareIds, toggleCompare, clearCompare } = useCompare();

    return (
        <main className={styles.home}>
            <HomeIntroSection />
            <PopularAuctionsSection
                auctions={auctions}
                loading={loading}
                error={error}
                compareIds={compareIds}
                onToggleCompare={toggleCompare}
            />
            <ComparePanel auctions={auctions} compareIds={compareIds} onClear={clearCompare} />
            <CompareTray auctions={auctions} compareIds={compareIds} onClear={clearCompare} />
        </main>
    );
};

export default Home;
