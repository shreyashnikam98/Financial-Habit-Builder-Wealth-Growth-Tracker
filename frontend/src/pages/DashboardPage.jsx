import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import {
  ResponsiveContainer,
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Wallet,
  Receipt,
  TrendingUp,
  LineChart as LineChartIcon,
  Award,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Flame,
  Plus,
  Sparkles,
  RefreshCw,
  BrainCircuit
} from 'lucide-react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);

  // Data states
  const [wealthSummary, setWealthSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [habits, setHabits] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [insight, setInsight] = useState(null);
  const [insightLoading, setInsightLoading] = useState(false);

  const fetchMonthlyInsight = async (force = false) => {
    setInsightLoading(true);
    try {
      const { data } = await axiosClient.post(`/insights/monthly${force ? '?force=true' : ''}`);
      setInsight(data);
      if (force) {
        toast.success('Monthly insight updated!');
      }
    } catch (err) {
      console.error('Error fetching insight:', err);
      setInsight({ error: true, narrativeText: 'Insight unavailable right now — check back later' });
    } finally {
      setInsightLoading(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [wRes, aRes, hRes, eRes, bRes] = await Promise.all([
        axiosClient.get('/wealth'),
        axiosClient.get('/reports/analytics'),
        axiosClient.get('/habits'),
        axiosClient.get('/expenses'),
        axiosClient.get('/budgets')
      ]);

      setWealthSummary(wRes.data);
      setAnalytics(aRes.data);
      setHabits(hRes.data);
      setRecentExpenses(eRes.data.slice(0, 5));
      setBudgets(bRes.data);
      fetchMonthlyInsight(false);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleHabitToday = async (habitId, currentCompleted) => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      await axiosClient.put(`/habits/${habitId}/toggle`, {
        date: todayStr,
        completed: !currentCompleted
      });
      toast.success('Habit status updated!');
      fetchData();
    } catch (err) {
      toast.error('Failed to update habit');
    }
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';

  // Computed summary values
  const totalBalance = wealthSummary?.netWealth || 85000;
  const totalIncome = analytics?.monthlyComparison?.[5]?.Income || wealthSummary?.totalIncome || 45000;
  const totalExpense = analytics?.monthlyComparison?.[5]?.Expenses || wealthSummary?.totalExpenses || 28000;
  const totalSavings = Math.max(0, totalIncome - totalExpense);
  const totalInvestment = wealthSummary?.totalInvestments || 230000;
  const financialScore = analytics?.financialHealthScore || 82;
  const avgHabitScore = analytics?.avgHabitScore || 80;

  const exceededBudgets = budgets.filter((b) => b.isExceeded);

  const chartData = wealthSummary?.wealthTrend || [
    { month: 'Feb', wealth: 620000 },
    { month: 'Mar', wealth: 670000 },
    { month: 'Apr', wealth: 720000 },
    { month: 'May', wealth: 780000 },
    { month: 'Jun', wealth: 830000 },
    { month: 'Jul', wealth: totalBalance }
  ];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="p-8 space-y-8 flex-1 overflow-y-auto">
          {/* Exceeded Budget Alert Notification Banner */}
          {exceededBudgets.length > 0 && (
            <div className="bg-rose-500/10 border border-rose-500/40 p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Budget Limit Warning!</h4>
                  <p className="text-xs text-rose-300">
                    You have exceeded your limit in {exceededBudgets.map((b) => b.category).join(', ')}. Review your budget planner.
                  </p>
                </div>
              </div>
              <Link
                to="/budget"
                className="px-4 py-2 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs hover:bg-rose-400 transition-colors"
              >
                Manage Budget
              </Link>
            </div>
          )}

          {/* 1. Summary Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {/* Card 1: Balance */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Total Net Wealth</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                {currencySymbol}{totalBalance.toLocaleString()}
              </h3>
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> Net Assets Accumulated
              </span>
            </div>

            {/* Card 2: Income */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Monthly Income</span>
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                {currencySymbol}{totalIncome.toLocaleString()}
              </h3>
              <span className="text-[11px] text-slate-400">Salary & Side Incomes</span>
            </div>

            {/* Card 3: Expenses */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Monthly Expenses</span>
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                {currencySymbol}{totalExpense.toLocaleString()}
              </h3>
              <span className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                <ArrowDownRight className="w-3 h-3" /> Monthly Outflow
              </span>
            </div>

            {/* Card 4: Savings */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Monthly Savings</span>
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                {currencySymbol}{totalSavings.toLocaleString()}
              </h3>
              <span className="text-[11px] text-teal-400 font-semibold">
                {totalIncome > 0 ? Math.round((totalSavings / totalIncome) * 100) : 0}% Savings Rate
              </span>
            </div>

            {/* Card 5: Investment Value */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Investment Value</span>
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <LineChartIcon className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                {currencySymbol}{totalInvestment.toLocaleString()}
              </h3>
              <span className="text-[11px] text-indigo-400 font-semibold">Portfolio Value</span>
            </div>
          </div>

          {/* 2. Main Graph & Financial Score Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Wealth Growth Graph */}
            <div className="lg:col-span-2 glass-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Wealth Growth Trend</h3>
                  <p className="text-xs text-slate-400">Net wealth trajectory over time</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-lg bg-slate-800 text-slate-300 font-semibold">
                  Monthly Growth
                </span>
              </div>

              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <ReLineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                      formatter={(val) => [`${currencySymbol}${Number(val).toLocaleString()}`, 'Net Wealth']}
                    />
                    <Line
                      type="monotone"
                      dataKey="wealth"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#10b981' }}
                      activeDot={{ r: 8 }}
                    />
                  </ReLineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Financial Health Score & Habit Score gauge */}
            <div className="glass-card p-6 flex flex-col justify-between space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">Financial Health Score</h3>
                <p className="text-xs text-slate-400">Algorithmic rating out of 100</p>
              </div>

              {/* Score Gauge Ring */}
              <div className="flex flex-col items-center justify-center my-2">
                <div className="w-36 h-36 rounded-full border-8 border-emerald-500/20 border-t-emerald-400 flex flex-col items-center justify-center relative shadow-xl">
                  <span className="text-4xl font-extrabold text-white">{financialScore}</span>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">/ 100</span>
                </div>

                <div className="mt-4 text-center">
                  <span className="text-xs font-bold text-emerald-400 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                    {financialScore >= 80 ? 'Excellent Status' : 'Good Progress'}
                  </span>
                </div>
              </div>

              {/* Habit Completion Progress Ring */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-medium">Habit Completion Rate</span>
                  <span className="text-emerald-400 font-bold">{avgHabitScore}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${avgHabitScore}%` }}
                  />
                </div>
              </div>

              {/* Feature 1 — Your Monthly Insight AI Card */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-3 relative shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-xs font-extrabold text-white tracking-wide uppercase">Your Monthly Insight</h4>
                  </div>
                  <button
                    onClick={() => fetchMonthlyInsight(true)}
                    disabled={insightLoading}
                    title="Refresh Insight"
                    className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${insightLoading ? 'animate-spin text-emerald-400' : ''}`} />
                  </button>
                </div>

                {insightLoading ? (
                  /* Loading Skeleton */
                  <div className="space-y-2 py-1 animate-pulse">
                    <div className="h-3 bg-slate-800 rounded w-full" />
                    <div className="h-3 bg-slate-800 rounded w-5/6" />
                    <div className="h-3 bg-slate-800 rounded w-4/6" />
                  </div>
                ) : insight?.error ? (
                  <p className="text-xs text-rose-300 italic">{insight.narrativeText}</p>
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed font-normal">
                    {insight?.narrativeText || 'Analyzing monthly income, expenses, and habits to build your personalized narrative...'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 3. Quick Habit Check-in & Recent Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Habits Quick Check-in */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-400 animate-bounce" />
                  <h3 className="text-base font-bold text-white">Daily Habit Check-in</h3>
                </div>
                <Link to="/habits" className="text-xs text-emerald-400 font-semibold hover:underline">
                  Manage All Habits →
                </Link>
              </div>

              <div className="space-y-3">
                {habits.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No habits added yet. Create one now!</p>
                ) : (
                  habits.slice(0, 4).map((habit) => {
                    const todayStr = new Date().toISOString().split('T')[0];
                    const todayLog = habit.completionLog?.find((l) => l.date === todayStr);
                    const isCompleted = todayLog?.completed || false;

                    return (
                      <div
                        key={habit._id}
                        className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-colors"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-white">{habit.habitName}</h4>
                          <span className="text-[11px] text-slate-400">
                            Streak: <span className="text-amber-400 font-bold">{habit.streak} days 🔥</span> | Score:{' '}
                            <span className="text-emerald-400 font-bold">{habit.habitScore}%</span>
                          </span>
                        </div>
                        <button
                          onClick={() => handleToggleHabitToday(habit._id, isCompleted)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                            isCompleted
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" /> {isCompleted ? 'Done Today' : 'Check-in'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Recent Expenses List */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">Recent Transactions</h3>
                <Link to="/expenses" className="text-xs text-emerald-400 font-semibold hover:underline">
                  View All Expenses →
                </Link>
              </div>

              <div className="space-y-3">
                {recentExpenses.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No expense transactions recorded.</p>
                ) : (
                  recentExpenses.map((exp) => (
                    <div
                      key={exp._id}
                      className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-800 text-rose-400 flex items-center justify-center font-bold text-xs">
                          {exp.category.slice(0, 2)}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white">{exp.description || exp.category}</h4>
                          <span className="text-[11px] text-slate-400">{new Date(exp.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-rose-400">
                        -{currencySymbol}{exp.amount.toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
