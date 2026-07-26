import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { Bell, Check, Trash2, AlertTriangle, Flame, Target, Info } from 'lucide-react';
import { toast } from 'react-toastify';

const NotificationPage = () => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/notifications');
      setNotifications(data.notifications || []);
    } catch (err) {
      toast.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await axiosClient.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axiosClient.put('/notifications/read-all');
      toast.success('All notifications marked as read');
      fetchNotifications();
    } catch (err) {
      toast.error('Failed to update notifications');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/notifications/${id}`);
      fetchNotifications();
    } catch (err) {
      toast.error('Failed to delete notification');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'budget':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      case 'habit':
        return <Flame className="w-5 h-5 text-amber-400" />;
      case 'goal':
        return <Target className="w-5 h-5 text-purple-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Bell className="w-6 h-6 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">In-App Notification Center</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Real-time alerts for budget overspending, daily habit check-ins, and goal deadlines
              </p>
            </div>

            {notifications.some((n) => !n.isRead) && (
              <button
                onClick={handleMarkAllRead}
                className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold text-xs hover:bg-slate-700 transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Mark All As Read
              </button>
            )}
          </div>

          {/* Notifications List Card */}
          <div className="glass-card overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h4 className="text-sm font-bold text-white">Alert Activity Feed</h4>
              <span className="text-xs text-slate-400">{notifications.length} alerts</span>
            </div>

            <div className="divide-y divide-slate-800/60">
              {notifications.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-500">
                  No notifications! You are completely up to date.
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item._id}
                    className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                      item.isRead ? 'bg-slate-900/40 text-slate-400' : 'bg-slate-800/30 text-white font-medium'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                        {getIcon(item.type)}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm">{item.message}</p>
                        <span className="text-[10px] text-slate-500 block">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!item.isRead && (
                        <button
                          onClick={() => handleMarkRead(item._id)}
                          className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs hover:bg-emerald-500/30"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default NotificationPage;
