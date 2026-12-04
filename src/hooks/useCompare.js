
import { useContext } from 'react';
import CompareContext from '../contexts/CompareContext.js';

const useCompare = () => {
    const context = useContext(CompareContext);

    if (!context) {
        throw new Error(
            'useCompare must be used within CompareProvider'
        );
    }

    return context;
};

export default useCompare;
