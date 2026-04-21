import React from 'react';
import { LogOut, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-surface-200 bg-white/60 backdrop-blur-xl px-6 w-full">
      <div className="flex-1">
        <h2 className="text-xl font-semibold text-surface-900 capitalize">
          {user?.role?.replace('_', ' ')} Dashboard
        </h2>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-surface-400 hover:text-surface-600 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>
        <div className="h-8 w-px bg-surface-200 mx-2"></div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-surface-900 leading-none">{user?.name}</span>
            <span className="text-xs text-surface-500 mt-1 capitalize">{user?.role?.replace('_', ' ')}</span>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg border border-primary-200">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="ml-2 p-2 text-surface-400 hover:text-red-500 transition-colors"
          title="Logout"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};
