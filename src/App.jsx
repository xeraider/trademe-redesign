
import { Routes, Route } from 'react-router-dom';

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

const App = () => {

    return (
        <AuthProvider>
            <CompareProvider>

                <Navbar />

                <Routes>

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

                </Routes>

                <Footer />

            </CompareProvider>
        </AuthProvider>
    );
};

export default App;
