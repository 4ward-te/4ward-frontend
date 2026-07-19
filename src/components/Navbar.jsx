import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard';

  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-20 shadow-sm">
      <div className="flex justify-between items-center w-full max-w-container-max mx-auto h-full px-margin-mobile md:px-6">
        <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          <img
            src="/logo.png"
            alt="Team Fourward Logo"
            className="h-10 w-10 rounded-full object-cover border border-outline-variant"
          />
          <div className="flex items-baseline gap-2">
            <span className="text-headline-md font-headline-md font-bold text-primary">
              Team Fourward
            </span>
            <span className="hidden md:inline text-label-md text-on-surface-variant italic opacity-70">
              Four becomes Force
            </span>
          </div>
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className={`font-label-md text-label-md py-1 transition-colors duration-200 ${
              !isDashboard
                ? 'text-secondary font-bold border-b-2 border-secondary'
                : 'text-on-surface-variant hover:text-secondary'
            }`}
          >
            Home
          </Link>
          
          {user ? (
            <>
              <Link
                to="/dashboard"
                className={`font-label-md text-label-md py-1 transition-colors duration-200 ${
                  isDashboard
                    ? 'text-secondary font-bold border-b-2 border-secondary'
                    : 'text-on-surface-variant hover:text-secondary'
                }`}
              >
                Dashboard
              </Link>
              <div className="flex items-center gap-3 ml-2 border-l border-outline-variant pl-4">
                <span className="text-label-sm font-semibold text-primary hidden sm:inline">
                  Hi, {user.name}
                </span>
                <button
                  onClick={() => {
                    onLogout();
                    navigate('/');
                  }}
                  className="px-4 py-2 bg-error hover:bg-error/90 text-white text-label-md rounded-md transition-colors font-medium cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="px-5 py-2 bg-primary hover:bg-primary/90 text-white text-label-md rounded-md transition-all font-semibold hover:shadow-md cursor-pointer"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
