import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🎯 InterviewAI
      </Link>

      <div className="navbar-links">
        <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
          Home
        </Link>

        {user && (
          <Link
            to="/upload"
            className={`nav-link ${isActive('/upload') ? 'active' : ''}`}
          >
            Upload Resume
          </Link>
        )}

        {user ? (
          <div className="navbar-user">
            <span className="navbar-email">
              {user.displayName || user.email}
            </span>
            <button className="navbar-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className={`nav-link ${isActive('/login') ? 'active' : ''}`}
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
