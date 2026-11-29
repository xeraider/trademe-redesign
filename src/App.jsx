import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home.jsx';
import HomeAndLiving from './pages/HomeAndLiving.jsx';
import Listings from './pages/Listings.jsx';
import Comparisons from './pages/Comparisons.jsx';

import Navbar from './components/Navbar.jsx';

const App = () => {
  return (
      <>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home-and-living" element={<HomeAndLiving />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/comparisons" element={<Comparisons />} />
        </Routes>

      </>
  );
};

export default App;