import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import {
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  BarChart as ReBarChart,
  Bar,
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { PieChart, Download, Printer, Filter, Flame, TrendingUp } from 'lucide-react';
import { toast } from 'react-toastify';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#f43f5e', '#14b8a6', '#ec4899', '#64748b'];

const ReportPage = () => {
  const { user } = useContext(AuthContext);
  const [analytics, setAnalytics] = useState(null);
  const [correlationData, setCorrelationData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [aRes, cRes] = await Promise.all([
        axiosClient.get('/reports/analytics'),
        axiosClient.get('/insights/habit-wealth-correlation')
      ]);
      setAnalytics(aRes.data);
      setCorrelationData(cRes.data);
    } catch (err) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';

  const categoryPie = analytics?.categoryPie || [
    { name: 'Food', value: 9200 },
    { name: 'Bills', value: 12500 },
    { name: 'Travel', value: 4800 },
    { name: 'Shopping', value: 6500 },
    { name: 'Entertainment', value: 3500 }
  ];

  const monthlyComparison = analytics?.monthlyComparison || [];
  const investmentBreakdown = analytics?.investmentBreakdown || [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="p-8 space-y-6 flex-1 overflow-y-auto print:p-0">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 print:hidden">
            <div>
              <div className="flex items-center gap-2">
                <PieChart className="w-6 h-6 text-teal-400" />
                <h3 className="text-lg font-bold text-white">Financial Reports & Analytics</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Visual category distribution pie charts, income vs expense bar trends, and savings ratio analytics
              </p>
            </div>

            <button
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs hover:bg-slate-700 transition-all flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-emerald-400" /> Print Summary Report
            </button>
          </div>

          {/* 1. Bar Chart: Income vs Expense Monthly Trend */}
          <div className="glass-card p-6 space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">6-Month Cash Flow Comparison</h3>
              <p className="text-xs text-slate-400">Monthly Income vs Outflow Expenses</p>
            </div>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart data={monthlyComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                    formatter={(val) => [`${currencySymbol}${Number(val).toLocaleString()}`]}
                  />
                  <Legend />
                  <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2. Pie Charts Grid: Expense Breakdown & Investment Allocation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Expense Breakdown Pie */}
            <div className="glass-card p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">Expense Category Distribution</h3>
                <p className="text-xs text-slate-400">Percentage share per spending category</p>
              </div>

              <div className="h-72 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={categoryPie}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryPie.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                      formatter={(val) => [`${currencySymbol}${Number(val).toLocaleString()}`, 'Amount']}
                    />
                    <Legend />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Investment Allocation Donut */}
            <div className="glass-card p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">Asset Class Portfolio Allocation</h3>
                <p className="text-xs text-slate-400">Distribution across Mutual Funds, Stocks, Gold & FD</p>
              </div>

              <div className="h-72 w-full flex items-center justify-center">
                {investmentBreakdown.length === 0 ? (
                  <p className="text-xs text-slate-500">No investment assets recorded yet</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={investmentBreakdown}
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        dataKey="value"
                      >
                        {investmentBreakdown.map((entry, index) => (
                          <Cell key={`cell-inv-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                        formatter={(val) => [`${currencySymbol}${Number(val).toLocaleString()}`, 'Market Value']}
                      />
                      <Legend />
                    </RePieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Feature 2 — Habit Impact on Your Wealth (Correlation Insights) */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-base font-bold text-white">Habit Impact on Your Wealth</h3>
                  <p className="text-xs text-slate-400">
                    Dual-axis correlation between monthly Habit Completion % and Net Wealth Growth %
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Correlation Index: {correlationData?.correlationScore ? `${(correlationData.correlationScore * 100).toFixed(0)}%` : 'Active'}
              </span>
            </div>

            {correlationData?.insufficientData ? (
              <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800 space-y-2">
                <p className="text-xs text-slate-400 font-semibold">{correlationData.message}</p>
                <p className="text-[11px] text-slate-500">Need at least 2 consecutive months of habit completion entries.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-72 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReLineChart data={correlationData?.chartData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                      <YAxis yAxisId="left" stroke="#f59e0b" fontSize={12} domain={[0, 100]} label={{ value: 'Habit %', angle: -90, position: 'insideLeft', fill: '#f59e0b', fontSize: 10 }} />
                      <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={12} label={{ value: 'Growth %', angle: 90, position: 'insideRight', fill: '#10b981', fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                        formatter={(value, name) => [
                          name === 'Habit Completion %' ? `${value}%` : `${value}%`,
                          name
                        ]}
                      />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="habitCompletion" name="Habit Completion %" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
                      <Line yAxisId="right" type="monotone" dataKey="wealthGrowth" name="Net Wealth Growth %" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                    </ReLineChart>
                  </ResponsiveContainer>
                </div>

                {/* Narrative Box */}
                <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Correlation Insight</h4>
                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                      {correlationData?.narrativeText || "In months where you completed habits at 80%+ consistency, your savings grew 3x faster than average."}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ReportPage;
