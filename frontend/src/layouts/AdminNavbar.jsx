import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, LogOut, ExternalLink, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminNavbar() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 text-white">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-950">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base tracking-tight hidden sm:inline-block">
                HireMe<span className="text-indigo-400">.in</span>
              </span>
              <span className="text-[10px] font-bold tracking-widest uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                ADMIN CONSOLE
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/resumes"
            className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 hover:bg-slate-800 transition-colors"
            title="Switch to Candidate View"
          >
            <span>Candidate View</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          {user && (
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-indigo-300 flex items-center justify-center font-bold text-xs border border-slate-700">
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-200 leading-none">
                  {user.fullName || 'Administrator'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-none">{user.email}</p>
              </div>
              <button
                onClick={logout}
                className="text-slate-400 hover:text-rose-400 p-2 rounded-lg hover:bg-slate-800 transition-colors ml-1"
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
