import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, AlertCircle, Users, CheckSquare, Wrench, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

export const Sidebar = () => {
  const { user } = useAuth();

  const getNavItems = () => {
    const role = user?.role;
    const items = [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['CITIZEN', 'ADMIN', 'MUNICIPAL_OFFICER', 'SUPERVISOR', 'ENGINEER'] },
      { name: 'Report Pothole', path: '/dashboard/report', icon: AlertCircle, roles: ['CITIZEN'] },
      { name: 'User Management', path: '/dashboard/users', icon: Users, roles: ['ADMIN'] },
      { name: 'All Complaints', path: '/dashboard/complaints', icon: AlertCircle, roles: ['ADMIN', 'MUNICIPAL_OFFICER'] },
      { name: 'Work Orders', path: '/dashboard/work-orders', icon: Wrench, roles: ['SUPERVISOR', 'ENGINEER'] },
    ];
    
    return items.filter(item => item.roles.includes(role));
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-full w-64 flex-col border-r border-surface-200 bg-white/60 backdrop-blur-xl">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-surface-200">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <span className="text-lg font-bold text-surface-900">PotholeFix</span>
        </div>
      </div>
      
      <div className="flex flex-1 flex-col overflow-y-auto pt-4 pb-4">
        <nav className="flex-1 space-y-1 px-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                clsx(
                  isActive ? 'bg-primary-50 text-primary-600' : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900',
                  'group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200'
                )
              }
            >
              <item.icon
                className={clsx('mr-3 h-5 w-5 flex-shrink-0')}
                aria-hidden="true"
              />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};
