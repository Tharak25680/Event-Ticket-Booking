import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Ticket, User, LogOut } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const Navbar = () => {
  const { user, logout } = useAppContext();
  const location = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <Ticket size={28} color="#3b82f6" />
        <span className="gradient-text">DeptEvents</span>
      </Link>
      
      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Home
        </Link>
        {user ? (
          <>
            <Link to="/my-bookings" className={`nav-link ${location.pathname === '/my-bookings' ? 'active' : ''} flex items-center gap-2`}>
              <Ticket size={18} />
              My Bookings
            </Link>
            <Link to="/profile" className={`nav-link ${location.pathname === '/profile' ? 'active' : ''} flex items-center gap-2`}>
              <User size={18} />
              Profile
            </Link>
            <button onClick={logout} className="nav-link flex items-center gap-2" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              <LogOut size={18} />
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary">
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
