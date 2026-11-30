import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, FileSearch, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/resumes" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
              <FileSearch className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-900 text-base tracking-tight hidden sm:inline-block">
              HireMe<span className="text-indigo-600">.in</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-3">
              {user.role === 'ROLE_ADMIN' && (
                <Link
                  to="/admin/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-indigo-300 hover:bg-slate-800 text-xs font-semibold border border-slate-700 transition-colors"
                  title="Switch to Admin Console"
                >
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Admin Console</span>
                </Link>
              )}
              <Link
                to="/profile"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold text-xs border border-indigo-200">
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold text-slate-800 leading-none">
                    {user.fullName || 'User Profile'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-none">{user.email}</p>
                </div>
              </Link>
              <button
                onClick={logout}
                className="text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50 transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
