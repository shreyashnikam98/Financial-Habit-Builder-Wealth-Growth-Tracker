import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  CheckSquare,
  Target,
  LineChart,
  PieChart,
  Bell,
  User,
  LogOut,
  TrendingUp,
  Landmark,
  Layers
} from 'lucide-react';

const AppSidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Income', path: '/income', icon: Wallet },
    { label: 'Expenses', path: '/expenses', icon: Receipt },
    { label: 'Habits Builder', path: '/habits', icon: CheckSquare, badge: 'Core' },
    { label: 'Financial Goals', path: '/goals', icon: Target },
    { label: 'Wealth Tracker', path: '/wealth', icon: TrendingUp },
    { label: 'Debt Payoff Planner', path: '/debt-payoff', icon: Layers, badge: 'New' },
    { label: 'Investments', path: '/investments', icon: LineChart },
    { label: 'Budget Planner', path: '/budget', icon: Landmark },
    { label: 'Reports & Analytics', path: '/reports', icon: PieChart },
    { label: 'Notifications', path: '/notifications', icon: Bell },
    { label: 'Profile & Settings', path: '/profile', icon: User }
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-40 select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <TrendingUp className="w-6 h-6 text-slate-950 font-bold" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-white leading-none">FinHabit</h1>
          <span className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">Wealth Growth</span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* User Footer Profile Card */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={user?.name}
              className="w-9 h-9 rounded-full object-cover border border-emerald-500/40"
            />
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.name || 'User Account'}</p>
              <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;
