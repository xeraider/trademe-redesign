
import { useSyncExternalStore } from 'react';

import {
    Routes,
    Route,
    useLocation
} from 'react-router-dom';

import Home from './pages/Home.jsx';
import HomeAndLiving from './pages/HomeAndLiving.jsx';
import Marketplace from './pages/Marketplace.jsx';
import Listings from './pages/Listings.jsx';
import Comparisons from './pages/Comparisons.jsx';
import ListingPage from './pages/ListingPage.jsx';
import Login from './pages/Login.jsx';
import CreateAccount from './pages/CreateAccount.jsx';
import Watchlist from './pages/Watchlist.jsx';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CompareProvider from './components/CompareProvider.jsx';
import AuthProvider from './components/AuthProvider.jsx';

const mobileQuery = '(max-width: 768px)';

const subscribeToViewport = (callback) => {

    const mediaQuery = window.matchMedia(mobileQuery);

    mediaQuery.addEventListener('change', callback);

    return () => {
        mediaQuery.removeEventListener('change', callback);
    };
};

const getMobileSnapshot = () =>
    window.matchMedia(mobileQuery).matches;

const getServerSnapshot = () => false;

const App = () => {

    const location = useLocation();

    const isMobile = useSyncExternalStore(
        subscribeToViewport,
        getMobileSnapshot,
        getServerSnapshot
    );

    const requestedReturnTo = location.state?.returnTo;

    const showLoginSheet =
        isMobile &&
        location.pathname === '/login' &&
        typeof requestedReturnTo === 'string' &&
        (
            /^\/listings\/[^/?#\\]+$/.test(requestedReturnTo) ||
            /^\/comparisons(\?ids=[^#\\]*)?$/.test(requestedReturnTo)
        );

    return (
        <AuthProvider>
            <CompareProvider>

                <Navbar />

                <Routes
                    location={
                        showLoginSheet
                            ? requestedReturnTo
                            : location
                    }
                >

                    <Route path="/" element={<Home />} />

                    <Route
                        path="/home-and-living"
                        element={<HomeAndLiving />}
                    />

                    <Route
                        path="/marketplace"
                        element={<Marketplace />}
                    />

                    <Route
                        path="/listings"
                        element={<Listings />}
                    />

                    <Route
                        path="/listings/:id"
                        element={<ListingPage />}
                    />

                    <Route
                        path="/comparisons"
                        element={<Comparisons />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/signup"
                        element={<CreateAccount />}
                    />

                    <Route
                        path="/watchlist"
                        element={<Watchlist />}
                    />

                </Routes>

                <Footer />

                {showLoginSheet && (
                    <Login asSheet={true} />
                )}

            </CompareProvider>
        </AuthProvider>
    );
};

export default App;
