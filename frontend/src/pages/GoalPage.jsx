import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { Target, Plus, Trash2, CheckCircle2, Sparkles, DollarSign, Calendar, Flame } from 'lucide-react';
import { toast } from 'react-toastify';

const GoalPage = () => {
  const { user } = useContext(AuthContext);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');

  // New Goal Form
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [category, setCategory] = useState('General');

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/goals');
      setGoals(data);
    } catch (err) {
      toast.error('Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!goalName || !targetAmount || !deadline) {
      toast.error('Please complete required goal fields');
      return;
    }

    try {
      await axiosClient.post('/goals', {
        goalName,
        targetAmount: Number(targetAmount),
        savedAmount: Number(savedAmount || 0),
        deadline,
        category
      });
      toast.success('New Financial Goal Created!');
      setShowGoalModal(false);
      setGoalName('');
      setTargetAmount('');
      setSavedAmount('');
      fetchGoals();
    } catch (err) {
      toast.error('Failed to create goal');
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (!depositAmount || depositAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      await axiosClient.put(`/goals/${selectedGoalId}/deposit`, { amount: Number(depositAmount) });
      toast.success('Funds added to financial goal!');
      setShowDepositModal(false);
      setDepositAmount('');
      fetchGoals();
    } catch (err) {
      toast.error('Failed to add funds');
    }
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    try {
      await axiosClient.delete(`/goals/${id}`);
      toast.success('Goal deleted');
      fetchGoals();
    } catch (err) {
      toast.error('Failed to delete goal');
    }
  };

  // Presets
  const presetTemplates = [
    { name: '6-Month Emergency Reserve', target: 300000, category: 'Emergency' },
    { name: 'Buy EV Electric Car', target: 800000, category: 'Vehicle' },
    { name: 'House Down Payment Fund', target: 1500000, category: 'Real Estate' },
    { name: 'Europe Summer Vacation', target: 180000, category: 'Travel' },
    { name: 'MacBook Pro Laptop', target: 120000, category: 'Electronics' }
  ];

  const applyTemplate = (preset) => {
    setGoalName(preset.name);
    setTargetAmount(preset.target);
    setCategory(preset.category);
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';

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
                <Target className="w-6 h-6 text-purple-400" />
                <h3 className="text-lg font-bold text-white">Financial Goals Monitor</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Track long-term financial milestones, emergency reserves, and major purchases
              </p>
            </div>

            <button
              onClick={() => setShowGoalModal(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-extrabold text-xs hover:from-purple-400 hover:to-indigo-400 shadow-lg shadow-purple-500/20 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add New Goal
            </button>
          </div>

          {/* Goal Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.length === 0 ? (
              <div className="md:col-span-3 glass-card p-12 text-center space-y-4">
                <Target className="w-12 h-12 text-purple-400/50 mx-auto" />
                <h4 className="text-base font-bold text-white">No Financial Goals Set</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Set clear targets like an Emergency Fund or buying your dream car to keep yourself motivated!
                </p>
                <button
                  onClick={() => setShowGoalModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-purple-500 text-white font-bold text-xs hover:bg-purple-400"
                >
                  Create Goal
                </button>
              </div>
            ) : (
              goals.map((goal) => {
                const progress = goal.progressPercentage || Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
                const isCompleted = goal.status === 'Completed' || progress >= 100;

                return (
                  <div
                    key={goal._id}
                    className="glass-card p-6 border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between space-y-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h4 className="text-base font-bold text-white">{goal.goalName}</h4>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {goal.category}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            isCompleted
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          }`}
                        >
                          {isCompleted ? 'Completed' : 'In Progress'}
                        </span>
                      </div>

                      {/* Amounts Display */}
                      <div className="flex justify-between items-baseline my-3">
                        <span className="text-2xl font-extrabold text-white">
                          {currencySymbol}{goal.savedAmount.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">
                          Target: {currencySymbol}{goal.targetAmount.toLocaleString()}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-slate-400">Progress</span>
                          <span className={isCompleted ? 'text-emerald-400' : 'text-purple-400'}>{progress}%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCompleted ? 'bg-emerald-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        Deadline: {new Date(goal.deadline).toLocaleDateString()}
                      </span>

                      <div className="flex items-center gap-2">
                        {!isCompleted && (
                          <button
                            onClick={() => {
                              setSelectedGoalId(goal._id);
                              setShowDepositModal(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-300 font-bold text-xs hover:bg-purple-500/30 transition-colors"
                          >
                            + Add Funds
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteGoal(goal._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Modal for Creating Goal */}
          {showGoalModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">Create Financial Goal</h3>
                  <button
                    onClick={() => setShowGoalModal(false)}
                    className="text-slate-400 hover:text-white text-sm font-bold"
                  >
                    ✕
                  </button>
                </div>

                {/* Preset Templates */}
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Preset Templates:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {presetTemplates.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => applyTemplate(preset)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold hover:border-purple-500 hover:text-purple-300 transition-colors"
                      >
                        + {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleCreateGoal} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Goal Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 6-Month Emergency Reserve"
                      value={goalName}
                      onChange={(e) => setGoalName(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Target Amount ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="300000"
                        value={targetAmount}
                        onChange={(e) => setTargetAmount(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Current Saved ({currencySymbol})</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={savedAmount}
                        onChange={(e) => setSavedAmount(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Deadline</label>
                      <input
                        type="date"
                        required
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500"
                      >
                        <option value="Emergency">Emergency Reserve</option>
                        <option value="Vehicle">Vehicle Purchase</option>
                        <option value="Real Estate">House / Real Estate</option>
                        <option value="Travel">Vacation & Travel</option>
                        <option value="Electronics">Electronics</option>
                        <option value="General">General Milestone</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowGoalModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-purple-500 text-white font-bold text-xs hover:bg-purple-400"
                    >
                      Create Goal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Deposit Funds Modal */}
          {showDepositModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl space-y-4">
                <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">Add Funds To Goal</h3>

                <form onSubmit={handleDeposit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Deposit Amount ({currencySymbol})</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 10000"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowDepositModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-purple-500 text-white font-bold text-xs hover:bg-purple-400"
                    >
                      Add Deposit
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

export default GoalPage;
