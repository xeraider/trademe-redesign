import { useState } from 'react';

const useCompare = () => {
  const [compareIds, setCompareIds] = useState([]);

  const toggleCompare = (id) => {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((itemId) => itemId !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  };

  return { compareIds, toggleCompare };
};

export default useCompare;
