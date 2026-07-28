import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { Bell, Check, Trash2, AlertTriangle, Flame, Target, Info, Sparkles, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';

const NotificationPage = () => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Allocation Modal State
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [allocAmount, setAllocAmount] = useState('');
  const [allocName, setAllocName] = useState('');
  const [allocType, setAllocType] = useState('Mutual Funds');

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

  // Open Allocate Modal
  const openAllocateModal = (item) => {
    setSelectedNotification(item);
    setAllocAmount(item.actionableData?.suggestedAmount || 2000);
    setAllocName(`${item.actionableData?.habitName || 'Streak'} Savings Mutual Fund`);
    setAllocType('Mutual Funds');
  };

  // Confirm Allocation Submit
  const handleConfirmAllocation = async (e) => {
    e.preventDefault();
    if (!selectedNotification) return;

    try {
      const { data } = await axiosClient.post(`/notifications/${selectedNotification._id}/allocate`, {
        amount: Number(allocAmount),
        investmentName: allocName,
        investmentType: allocType
      });
      toast.success(data.message || 'Successfully allocated funds into Investment portfolio!');
      setSelectedNotification(null);
      fetchNotifications();
    } catch (err) {
      toast.error('Failed to allocate investment');
    }
  };

  // Handle "Not Now" Dismiss
  const handleDismissNudge = async (id) => {
    try {
      await axiosClient.post(`/notifications/${id}/dismiss`);
      toast.info('Streak nudge dismissed');
      fetchNotifications();
    } catch (err) {
      toast.error('Failed to dismiss nudge');
    }
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';

  const getIcon = (type) => {
    switch (type) {
      case 'budget':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      case 'habit':
      case 'streak_nudge':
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
                Real-time alerts for budget limits, habit streak auto-nudges, and milestone achievements.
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
                notifications.map((item) => {
                  const isNudge = item.type === 'streak_nudge' || item.actionableData?.suggestedAmount;
                  const nudgeStatus = item.actionableData?.status || 'pending';

                  return (
                    <div
                      key={item._id}
                      className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                        item.isRead ? 'bg-slate-900/40 text-slate-400' : 'bg-slate-800/30 text-white font-medium'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                          {getIcon(item.type)}
                        </div>
                        <div className="space-y-1.5">
                          <p className="text-sm">{item.message}</p>

                          {/* Actionable Nudge Badge Status */}
                          {isNudge && (
                            <div className="pt-1">
                              {nudgeStatus === 'completed' ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                                  ✓ Allocated to Investments
                                </span>
                              ) : nudgeStatus === 'dismissed' ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full">
                                  Dismissed
                                </span>
                              ) : null}
                            </div>
                          )}

                          <span className="text-[10px] text-slate-500 block">
                            {new Date(item.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 shrink-0">
                        {isNudge && nudgeStatus === 'pending' && (
                          <>
                            <button
                              onClick={() => openAllocateModal(item)}
                              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold text-xs hover:from-emerald-400 hover:to-teal-300 shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1"
                            >
                              <Sparkles className="w-3.5 h-3.5" /> Allocate Now
                            </button>
                            <button
                              onClick={() => handleDismissNudge(item._id)}
                              className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-700 transition-colors"
                            >
                              Not Now
                            </button>
                          </>
                        )}

                        {!isNudge && !item.isRead && (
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
                  );
                })
              )}
            </div>
          </div>

          {/* Allocation Confirmation Modal */}
          {selectedNotification && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-base font-bold text-white">Confirm Investment Allocation</h3>
                  </div>
                  <button onClick={() => setSelectedNotification(null)} className="text-slate-400 hover:text-white text-sm">
                    ✕
                  </button>
                </div>

                <form onSubmit={handleConfirmAllocation} className="space-y-4">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300">
                    Auto-transfer funds from your daily streak savings directly into your investment portfolio.
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Investment Name</label>
                    <input
                      type="text"
                      required
                      value={allocName}
                      onChange={(e) => setAllocName(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Asset Category</label>
                      <select
                        value={allocType}
                        onChange={(e) => setAllocType(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="Mutual Funds">Mutual Funds</option>
                        <option value="Stocks">Stocks</option>
                        <option value="Gold">Gold</option>
                        <option value="Fixed Deposit">Fixed Deposit</option>
                        <option value="Cryptocurrency">Cryptocurrency</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Amount ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={allocAmount}
                        onChange={(e) => setAllocAmount(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedNotification(null)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs hover:bg-emerald-400"
                    >
                      Confirm Allocation
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default NotificationPage;
