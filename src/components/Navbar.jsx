import { Link } from 'react-router-dom';

const Navbar = () => {
    return (
        <nav>
            <Link to="/">Home</Link>
            <Link to="/home-and-living">Home and Living</Link>
            <Link to="/listings">Listings</Link>
            <Link to="/comparisons">Comparisons</Link>
        </nav>
    );
};

export default Navbar;