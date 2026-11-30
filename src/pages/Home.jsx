import { useEffect, useState } from 'react';
import ComparePanel from '../components/ComparePanel.jsx';
import HomeIntroSection from '../components/HomeIntroSection.jsx';
import PopularAuctionsSection from '../components/PopularAuctionsSection.jsx';
import styles from '../styles/Home.module.css';

const Home = () => {
  const [compareIds, setCompareIds] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [auctionsLoading, setAuctionsLoading] = useState(true);
  const [auctionsError, setAuctionsError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadAuctions = async () => {
      try {
        const response = await fetch('/api/listings/popular', { signal: controller.signal });
        if (!response.ok) throw new Error('Failed to load popular auctions');

        const data = await response.json();
        setAuctions(data.auctions);
      } catch (error) {
        if (!controller.signal.aborted) setAuctionsError(true);
      } finally {
        if (!controller.signal.aborted) setAuctionsLoading(false);
      }
    };

    loadAuctions();
    return () => controller.abort();
  }, []);

  const toggleCompare = (id) => {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((itemId) => itemId !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  };

  return (
    <main className={styles.home}>
      <HomeIntroSection />
      <PopularAuctionsSection
        auctions={auctions}
        loading={auctionsLoading}
        error={auctionsError}
        compareIds={compareIds}
        onToggleCompare={toggleCompare}
      />
      <ComparePanel auctions={auctions} compareIds={compareIds} />
    </main>
  );
};

export default Home;
