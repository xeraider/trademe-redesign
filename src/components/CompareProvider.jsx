
import { useState } from 'react';
import CompareContext from '../contexts/CompareContext.js';

function CompareProvider({ children }) {

    const [compareIds, setCompareIds] = useState([]);

    // Add or remove listing

    const toggleCompare = (id) => {

        if (!id) return;

        setCompareIds(current => {

            if (current.includes(id)) {
                return current.filter(
                    itemId => itemId !== id
                );
            }

            // Maximum 3 listings

            if (current.length >= 3) {
                return current;
            }

            return [...current, id];
        });
    };

    // Remove listing

    const removeCompare = (id) => {

        setCompareIds(current =>
            current.filter(itemId => itemId !== id)
        );
    };

    // Clear comparison

    const clearCompare = () => {
        setCompareIds([]);
    };

    return (
        <CompareContext.Provider
            value={{
                compareIds,
                toggleCompare,
                removeCompare,
                clearCompare
            }}
        >
            {children}
        </CompareContext.Provider>
    );
}

export default CompareProvider;
