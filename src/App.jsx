import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home.jsx';
import HomeAndLiving from './pages/HomeAndLiving.jsx';
import Listings from './pages/Listings.jsx';
import Comparisons from './pages/Comparisons.jsx';
import ListingPage from './pages/ListingPage.jsx';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';

const App = () => {
  return (
      <>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home-and-living" element={<HomeAndLiving />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/listings/:id" element={<ListingPage />} />
          <Route path="/comparisons" element={<Comparisons />} />
        </Routes>

        <Footer />

      </>
  );
};

export default App;
