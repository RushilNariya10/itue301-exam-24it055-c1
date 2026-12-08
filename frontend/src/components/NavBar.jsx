import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          MediSlot
        </Link>
      </div>

      <div className="navbar-links">
        {!token && (
          <Link to="/" className="nav-link">
            Login
          </Link>
        )}
        {token && (
          <>
            <Link to="/book" className="nav-link">
              Book Appointment
            </Link>
            <Link to="/my-appointments" className="nav-link">
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link to="/doctor" className="nav-link">
                Doctor Panel
              </Link>
            )}
          </>
        )}
      </div>

      <div className="navbar-actions">
        {token ? (
          <>
            <span className="nav-user">
              {user?.name || 'User'} ({role})
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <span className="nav-guest">Guest</span>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
