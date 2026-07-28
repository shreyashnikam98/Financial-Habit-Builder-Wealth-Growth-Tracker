import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { CheckSquare, Plus, Trash2, Edit2, Flame, Award, Check, X, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';

const HabitPage = () => {
  const { user } = useContext(AuthContext);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [habitName, setHabitName] = useState('');
  const [target, setTarget] = useState('');
  const [frequency, setFrequency] = useState('Daily');

  const fetchHabits = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/habits');
      setHabits(data);
    } catch (err) {
      toast.error('Failed to fetch habits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const handleCreateHabit = async (e) => {
    e.preventDefault();
    if (!habitName) {
      toast.error('Please enter a habit name');
      return;
    }

    try {
      await axiosClient.post('/habits', { habitName, target, frequency });
      toast.success('New Financial Habit Created!');
      setShowModal(false);
      setHabitName('');
      setTarget('');
      setFrequency('Daily');
      fetchHabits();
    } catch (err) {
      toast.error('Failed to create habit');
    }
  };

  const handleToggleDate = async (habitId, dateStr, currentCompleted) => {
    try {
      await axiosClient.put(`/habits/${habitId}/toggle`, {
        date: dateStr,
        completed: !currentCompleted
      });
      fetchHabits();
    } catch (err) {
      toast.error('Failed to toggle habit status');
    }
  };

  const handleDeleteHabit = async (id) => {
    if (!window.confirm('Delete this habit?')) return;
    try {
      await axiosClient.delete(`/habits/${id}`);
      toast.success('Habit deleted');
      fetchHabits();
    } catch (err) {
      toast.error('Failed to delete habit');
    }
  };

  // Generate last 7 days array for weekly grid matrix
  const getPastSevenDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push({
        dateStr: d.toISOString().split('T')[0],
        dayName: d.toLocaleDateString('default', { weekday: 'short' })
      });
    }
    return days;
  };

  const pastSevenDays = getPastSevenDays();

  // Preset habit suggestions
  const presetHabits = [
    { name: 'Save ₹100 Daily to Savings', target: '₹100/day' },
    { name: 'Avoid Ordering Fast Food', target: 'Zero Swiggy/Zomato' },
    { name: 'Read 15 mins Finance Book', target: '15 mins/day' },
    { name: 'Review Expenses Before Bed', target: 'Daily check-in' }
  ];

  const applyPreset = (preset) => {
    setHabitName(preset.name);
    setTarget(preset.target);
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
                <CheckSquare className="w-6 h-6 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Financial Habit Builder</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Build disciplined financial habits, track daily check-in matrices, and earn streak badges!
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold text-xs hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Custom Habit
            </button>
          </div>

          {/* Habit Cards Grid */}
          <div className="space-y-4">
            {habits.length === 0 ? (
              <div className="glass-card p-12 text-center space-y-4">
                <CheckSquare className="w-12 h-12 text-emerald-400/50 mx-auto" />
                <h4 className="text-base font-bold text-white">No Habits Configured</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Habits are the foundation of wealth growth! Click below to add your first daily habit like saving money or avoiding unnecessary shopping.
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400"
                >
                  Create Your First Habit
                </button>
              </div>
            ) : (
              habits.map((habit) => {
                const habitScore = habit.habitScore || 80;
                const streak = habit.streak || 0;

                return (
                  <div
                    key={habit._id}
                    className="glass-card p-6 border-slate-800 hover:border-slate-700 transition-colors space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Left Title & Badge */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="text-base font-bold text-white">{habit.habitName}</h4>
                          <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            {habit.frequency}
                          </span>
                        </div>
                        {habit.target && (
                          <p className="text-xs text-slate-400">
                            Target Goal: <span className="text-slate-200 font-semibold">{habit.target}</span>
                          </p>
                        )}
                      </div>

                      {/* Right Stats Badges */}
                      <div className="flex items-center gap-4">
                        {/* Streak Badge & Milestone Badge */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
                            <Flame className="w-4 h-4 fill-amber-400 animate-pulse" />
                            <span>{streak} Day Streak</span>
                          </div>

                          {streak >= 7 && (
                            <div
                              title="Streak Milestone unlocked!"
                              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-extrabold flex items-center gap-1 shadow-sm"
                            >
                              🔥 {streak >= 30 ? '30d Master' : streak >= 15 ? '15d Legend' : '7d Milestone'}
                            </div>
                          )}
                        </div>

                        {/* Score Badge */}
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                          <Award className="w-4 h-4" />
                          <span>{habitScore}% Score</span>
                        </div>

                        <button
                          onClick={() => handleDeleteHabit(habit._id)}
                          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Weekly Check-in Grid Matrix */}
                    <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                        Past 7 Days Completion Log Matrix
                      </span>

                      <div className="grid grid-cols-7 gap-2">
                        {pastSevenDays.map((day) => {
                          const log = habit.completionLog?.find((l) => l.date === day.dateStr);
                          const isCompleted = log?.completed || false;
                          const isToday = day.dateStr === new Date().toISOString().split('T')[0];

                          return (
                            <div key={day.dateStr} className="text-center space-y-1.5">
                              <span className={`text-[10px] font-semibold block ${isToday ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
                                {day.dayName}
                              </span>

                              <button
                                onClick={() => handleToggleDate(habit._id, day.dateStr, isCompleted)}
                                className={`w-full py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center transition-all ${
                                  isCompleted
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-sm'
                                    : 'bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-700'
                                }`}
                              >
                                {isCompleted ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5 text-slate-600" />}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Modal for Creating Habit */}
          {showModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">Create Financial Habit</h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-slate-400 hover:text-white text-sm font-bold"
                  >
                    ✕
                  </button>
                </div>

                {/* Preset Suggestions */}
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Quick Preset Ideas:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {presetHabits.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold hover:border-emerald-500 hover:text-emerald-400 transition-colors"
                      >
                        + {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleCreateHabit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Habit Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Save ₹100 daily"
                      value={habitName}
                      onChange={(e) => setHabitName(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Target / Goal Description</label>
                    <input
                      type="text"
                      placeholder="e.g. Save ₹100 per day into emergency fund"
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Frequency</label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Daily">Daily Check-in</option>
                      <option value="Weekly">Weekly Goal</option>
                      <option value="Monthly">Monthly Target</option>
                    </select>
                  </div>

                  <div className="flex gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400"
                    >
                      Create Habit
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

export default HabitPage;
