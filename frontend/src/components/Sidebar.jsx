import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  MessageSquareCode,
  GraduationCap,
  BellRing,
  Compass,
  Building2,
  AlertTriangle,
  UserCheck,
  ShieldAlert
} from 'lucide-react';

export const Sidebar = () => {
  const { role } = useAuth();

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/chat', label: 'AI Chatbot', icon: MessageSquareCode, badge: 'RAG' },
    { to: '/academic', label: 'Academic Assistant', icon: GraduationCap },
    { to: '/notices', label: 'Smart Notices', icon: BellRing },
    { to: '/opportunities', label: 'Opportunities', icon: Compass },
    { to: '/campus', label: 'Campus Services', icon: Building2 },
    { to: '/grievances', label: 'Grievance Assistant', icon: AlertTriangle },
    { to: '/profile', label: 'Student Profile', icon: UserCheck },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Dashboard', icon: ShieldAlert, badge: 'Admin' },
  ];

  return (
    <aside className="w-64 bg-navy-950 text-slate-300 min-h-screen flex flex-col justify-between shrink-0 shadow-xl border-r border-navy-900">
      <div className="p-4">
        <div className="px-3 py-2 mb-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Student Navigation
          </span>
        </div>

        <nav className="space-y-1.5">
          {studentLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-300 hover:bg-navy-900 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] uppercase font-bold rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          {role === 'admin' && (
            <>
              <div className="pt-5 pb-2 px-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                  Administration
                </span>
              </div>
              {adminLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'text-purple-200 hover:bg-navy-900 hover:text-white'
                      }`
                    }
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 text-[10px] uppercase font-bold rounded bg-purple-500/20 text-purple-300 border border-purple-400/30">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </>
          )}
        </nav>
      </div>

      <div className="p-4 m-3 rounded-xl bg-navy-900/60 border border-navy-800 text-xs text-slate-400">
        <p className="font-semibold text-white mb-1">Central University Portal</p>
        <p className="text-[11px] leading-relaxed">Powered by Google Gemini & pgvector RAG for grounded campus answers.</p>
      </div>
    </aside>
  );
};
