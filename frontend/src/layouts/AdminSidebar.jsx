import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Briefcase, FileSpreadsheet, Shield } from 'lucide-react';

export default function AdminSidebar() {
  const navLinks = [
    {
      name: 'Dashboard Overview',
      to: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Job Postings',
      to: '/admin/jobs',
      icon: Briefcase,
    },
    {
      name: 'Applications',
      to: '/admin/applications',
      icon: FileSpreadsheet,
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 min-h-[calc(100vh-4rem)] flex flex-col shrink-0 text-slate-300">
      <div className="p-4 flex-1 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Platform Management
          </p>
          <nav className="space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-900/40'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`
                }
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-400 space-y-1">
        <div className="flex items-center gap-2 text-indigo-400 font-semibold">
          <Shield className="w-3.5 h-3.5" />
          <span>Admin Authorization Active</span>
        </div>
      </div>
    </aside>
  );
}
