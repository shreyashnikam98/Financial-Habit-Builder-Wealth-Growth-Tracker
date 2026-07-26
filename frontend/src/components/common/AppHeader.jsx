import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import axiosClient from '../../api/axiosClient';
import { Bell, Sparkles, User, Check, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';

const titleMap = {
  '/dashboard': 'Financial Dashboard',
  '/income': 'Income Management',
  '/expenses': 'Expense Management',
  '/habits': 'Financial Habit Builder',
  '/goals': 'Financial Goals Tracker',
  '/wealth': 'Net Wealth Tracker',
  '/investments': 'Investment Portfolio',
  '/budget': 'Budget Planner & Alerts',
  '/reports': 'Reports & Analytics',
  '/notifications': 'Notification Center',
  '/profile': 'Profile & Account Settings'
};

const AppHeader = () => {
  const { user, seedDemoData } = useContext(AuthContext);
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const currentTitle = titleMap[location.pathname] || 'Dashboard';

  const fetchNotifications = async () => {
    try {
      const { data } = await axiosClient.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [location.pathname, user]);

  const handleMarkAllRead = async () => {
    try {
      await axiosClient.put('/notifications/read-all');
      setUnreadCount(0);
      fetchNotifications();
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to update notifications');
    }
  };

  const handleSeedData = async () => {
    setSeeding(true);
    const success = await seedDemoData();
    setSeeding(false);
    if (success) {
      toast.success('Demo data populated successfully! Refreshing...');
      window.location.reload();
    } else {
      toast.error('Failed to seed demo data');
    }
  };

  return (
    <header className="h-20 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">{currentTitle}</h2>
        <p className="text-xs text-slate-400">Manage your wealth & financial habits effectively</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Seed Demo Data Button */}
        <button
          onClick={handleSeedData}
          disabled={seeding}
          title="Seed realistic demo data into your dashboard"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs font-semibold text-emerald-400 transition-colors"
        >
          <Sparkles className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
          <span>{seeding ? 'Seeding...' : 'Load Demo Data'}</span>
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowBellDropdown(!showBellDropdown)}
            className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:bg-slate-700 text-slate-300 relative transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showBellDropdown && (
            <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-medium text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60 custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">No notifications at the moment</div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item._id}
                      className={`p-3.5 text-xs transition-colors ${item.isRead ? 'bg-slate-900 text-slate-400' : 'bg-slate-800/50 text-slate-200 font-medium'}`}
                    >
                      <p>{item.message}</p>
                      <span className="text-[10px] text-slate-500 block mt-1">
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <div className="p-2 border-t border-slate-800 text-center bg-slate-950/40">
                <Link
                  to="/notifications"
                  onClick={() => setShowBellDropdown(false)}
                  className="text-xs text-emerald-400 font-semibold hover:underline"
                >
                  View Notification Center →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Badge */}
        <Link
          to="/profile"
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:bg-slate-700 transition-colors"
        >
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
            alt="Avatar"
            className="w-7 h-7 rounded-full object-cover border border-emerald-500/50"
          />
          <span className="text-xs font-semibold text-slate-200">{user?.name?.split(' ')[0] || 'User'}</span>
        </Link>
      </div>
    </header>
  );
};

export default AppHeader;
