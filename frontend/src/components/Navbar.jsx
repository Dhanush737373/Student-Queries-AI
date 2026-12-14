import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Bell, User as UserIcon, Shield, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navbar = () => {
  const { user, role, logout } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 lg:px-8 py-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-navy-900 text-white font-bold shadow-sm">
            <Sparkles className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-base font-bold text-navy-900 tracking-tight leading-none">
              Student Queries AI
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Campus Intelligence & Academic Hub
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
            role === 'admin' 
              ? 'bg-purple-100 text-purple-800 border border-purple-200' 
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}>
            {role === 'admin' ? (
              <>
                <Shield className="w-3 h-3 mr-1" />
                Administrator
              </>
            ) : (
              <>
                <UserIcon className="w-3 h-3 mr-1" />
                Student
              </>
            )}
          </span>

          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-semibold text-slate-800">
              {user?.full_name || 'Academic User'}
            </span>
            <span className="text-[11px] text-slate-500">
              {user?.profile?.roll_number || user?.email || 'Portal Member'}
            </span>
          </div>

          <div className="h-6 w-px bg-slate-200"></div>

          <button
            onClick={logout}
            title="Log Out"
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 border border-slate-200 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
