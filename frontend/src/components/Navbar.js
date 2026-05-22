import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiMenu, FiX, FiCode, FiHome } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-surface-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-glow transition-shadow">
              <FiCode className="text-white text-lg" />
            </div>
            <span className="font-display font-bold text-lg text-surface-800">
              DSA <span className="text-brand-600">Sheet</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden sm:flex items-center gap-6">
            <Link
              to="/dashboard"
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                isActive('/dashboard')
                  ? 'text-brand-600'
                  : 'text-surface-700 hover:text-brand-600'
              }`}
            >
              <FiHome size={16} />
              Dashboard
            </Link>

            <div className="h-6 w-px bg-surface-200" />

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center">
                <span className="text-brand-700 font-semibold text-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-sm text-surface-700 font-medium">{user?.name}</span>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-sm text-surface-700 hover:text-accent-red font-medium transition-colors"
            >
              <FiLogOut size={15} />
              Logout
            </button>
          </div>

          {/* Mobile toggle */}
          <button
            className="sm:hidden p-2 rounded-lg hover:bg-surface-100 transition"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="sm:hidden pb-4 animate-slide-down">
            <div className="flex flex-col gap-2">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-700 hover:bg-surface-100"
              >
                <FiHome size={16} />
                Dashboard
              </Link>
              <div className="flex items-center gap-2 px-3 py-2.5">
                <div className="w-7 h-7 bg-brand-100 rounded-full flex items-center justify-center">
                  <span className="text-brand-700 font-semibold text-xs">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-sm text-surface-700">{user?.name}</span>
              </div>
              <button
                onClick={() => { logout(); setMobileOpen(false); }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-accent-red hover:bg-rose-50 transition w-full text-left"
              >
                <FiLogOut size={15} />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
