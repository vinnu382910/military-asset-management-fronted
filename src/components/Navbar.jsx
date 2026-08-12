import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X, Shield } from 'lucide-react';

export const Navbar = ({ mobileMenuOpen, setMobileMenuOpen }) => {
  const { user, logout } = useAuth();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            Admin (Global)
          </span>
        );
      case 'BASE_COMMANDER':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            Base Commander
          </span>
        );
      case 'LOGISTICS_OFFICER':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Logistics Officer
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3">
        {/* Left: Mobile Toggle & Brand Header */}
        <div className="flex items-center space-x-3">
          {user && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition focus:outline-none focus:ring-2 focus:ring-slate-400"
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}

          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center font-black text-sm tracking-tight shadow-xs">
              KB
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-base font-bold text-slate-900 tracking-tight">Kristallball</span>
                <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                  Enterprise
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Military Asset Management System</p>
            </div>
          </div>
        </div>

        {/* Right: User Context & Logout */}
        {user && (
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <div className="flex items-center space-x-2 justify-end">
                <span className="font-semibold text-xs text-slate-800">{user.username}</span>
                {getRoleBadge(user.role)}
              </div>
              {user.baseId && (
                <p className="text-[11px] text-slate-500 mt-0.5">Assigned Base #{user.baseId}</p>
              )}
            </div>

            <button
              onClick={logout}
              className="flex items-center space-x-1.5 bg-white hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-md text-xs font-semibold border border-slate-300 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-slate-400"
              title="Sign Out of Kristallball"
              aria-label="Sign Out of System"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
