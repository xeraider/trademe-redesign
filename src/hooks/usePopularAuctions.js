import { useEffect, useState } from 'react';
import { fetchPopularAuctions } from '../services/auctionService.js';

const usePopularAuctions = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadAuctions = async () => {
      try {
        const results = await fetchPopularAuctions({ signal: controller.signal });
        setAuctions(results);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadAuctions();
    return () => controller.abort();
  }, []);

  return { auctions, loading, error };
};

export default usePopularAuctions;
