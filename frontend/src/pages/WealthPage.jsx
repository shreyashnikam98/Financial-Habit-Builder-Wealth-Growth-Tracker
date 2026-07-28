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
import { TrendingUp, Landmark, ShieldAlert, Plus, Trash2, ShieldCheck, ArrowRight, Layers, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import FutureSelfSimulator from '../components/FutureSelfSimulator';

const WealthPage = () => {
  const { user } = useContext(AuthContext);
  const [wealthData, setWealthData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Add Loan State
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [loanTitle, setLoanTitle] = useState('');
  const [loanLender, setLoanLender] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanInterest, setLoanInterest] = useState('');
  const [loanEMI, setLoanEMI] = useState('');

  const fetchWealthData = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/wealth');
      setWealthData(data);
    } catch (err) {
      toast.error('Failed to fetch net wealth summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWealthData();
  }, []);

  const handleAddLoan = async (e) => {
    e.preventDefault();
    if (!loanTitle || !loanAmount || loanAmount <= 0) {
      toast.error('Please provide valid loan details');
      return;
    }

    try {
      await axiosClient.post('/wealth/loans', {
        title: loanTitle,
        lender: loanLender,
        amount: Number(loanAmount),
        interestRate: Number(loanInterest || 0),
        monthlyEMI: Number(loanEMI || 0)
      });
      toast.success('Loan liability added to Net Wealth formula');
      setShowLoanModal(false);
      setLoanTitle('');
      setLoanLender('');
      setLoanAmount('');
      fetchWealthData();
    } catch (err) {
      toast.error('Failed to add loan');
    }
  };

  const handleDeleteLoan = async (id) => {
    if (!window.confirm('Remove this loan liability record?')) return;
    try {
      await axiosClient.delete(`/wealth/loans/${id}`);
      toast.success('Loan record removed');
      fetchWealthData();
    } catch (err) {
      toast.error('Failed to delete loan');
    }
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';

  const netWealth = wealthData?.netWealth || 0;
  const savings = wealthData?.savings || 0;
  const investments = wealthData?.totalInvestments || 0;
  const loans = wealthData?.totalLoans || 0;

  const trendData = wealthData?.wealthTrend || [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="p-8 space-y-8 flex-1 overflow-y-auto">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Net Wealth & Liability Engine</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Net Wealth Formula: <span className="text-emerald-400 font-bold">Savings</span> +{' '}
                <span className="text-indigo-400 font-bold">Investments</span> −{' '}
                <span className="text-rose-400 font-bold">Loans/Debts</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/debt-payoff"
                className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold text-xs hover:bg-rose-500/20 transition-all flex items-center gap-1.5"
              >
                <Layers className="w-4 h-4" /> Debt Payoff Planner
              </Link>
              <button
                onClick={() => setShowLoanModal(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-rose-400 font-bold text-xs hover:bg-slate-700 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Loan Liability
              </button>
            </div>
          </div>

          {/* 1. Net Wealth Formula Breakdown Card Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {/* Total Savings */}
            <div className="glass-card p-5 space-y-2 border-emerald-500/20">
              <span className="text-xs font-semibold text-slate-400">Total Liquid Savings</span>
              <h4 className="text-2xl font-extrabold text-emerald-400">
                +{currencySymbol}{savings.toLocaleString()}
              </h4>
              <p className="text-[11px] text-slate-400">Accumulated cash reserve</p>
            </div>

            {/* Investments */}
            <div className="glass-card p-5 space-y-2 border-indigo-500/20">
              <span className="text-xs font-semibold text-slate-400">Total Investments Value</span>
              <h4 className="text-2xl font-extrabold text-indigo-400">
                +{currencySymbol}{investments.toLocaleString()}
              </h4>
              <p className="text-[11px] text-slate-400">Current portfolio market value</p>
            </div>

            {/* Loans */}
            <div className="glass-card p-5 space-y-2 border-rose-500/20">
              <span className="text-xs font-semibold text-slate-400">Total Outstanding Loans</span>
              <h4 className="text-2xl font-extrabold text-rose-400">
                -{currencySymbol}{loans.toLocaleString()}
              </h4>
              <p className="text-[11px] text-slate-400">Liabilities deducted</p>
            </div>

            {/* Computed Net Wealth */}
            <div className="glass-card p-5 space-y-2 bg-gradient-to-br from-slate-900 to-slate-950 border-emerald-500/40 shadow-xl">
              <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">Computed Net Wealth</span>
              <h4 className="text-3xl font-black text-white">
                {currencySymbol}{netWealth.toLocaleString()}
              </h4>
              <p className="text-[11px] text-emerald-400 font-semibold">Your total net financial worth</p>
            </div>
          </div>

          {/* 2. Monthly Trend Chart */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">6-Month Wealth Growth Trajectory</h3>
                <p className="text-xs text-slate-400">Track how your net assets compound over time</p>
              </div>
            </div>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <ReLineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                    formatter={(val) => [`${currencySymbol}${Number(val).toLocaleString()}`, 'Net Wealth']}
                  />
                  <Line type="monotone" dataKey="wealth" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                </ReLineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Feature 4 — "Future Self" Wealth Projection Simulator */}
          <FutureSelfSimulator
            startingNetWealth={netWealth}
            monthlyIncome={wealthData?.totalIncome || 85000}
            defaultSavingsRate={
              wealthData?.totalIncome > 0
                ? Math.round((savings / wealthData.totalIncome) * 100)
                : 25
            }
            defaultHabitScore={80}
            currencySymbol={currencySymbol}
          />

          {/* 3. Loan Liabilities Manager */}
          <div className="glass-card overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h4 className="text-sm font-bold text-white">Active Loan Liabilities</h4>
              <span className="text-xs text-slate-400">{wealthData?.loans?.length || 0} loan records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-4">Loan Title</th>
                    <th className="p-4">Lender Institution</th>
                    <th className="p-4">Interest Rate</th>
                    <th className="p-4 text-right">Monthly EMI</th>
                    <th className="p-4 text-right">Outstanding Amount</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {!wealthData?.loans || wealthData.loans.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-slate-500">
                        No outstanding loans! Your Net Wealth has zero liability deductions.
                      </td>
                    </tr>
                  ) : (
                    wealthData.loans.map((loan) => (
                      <tr key={loan._id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-bold text-white">{loan.title}</td>
                        <td className="p-4 text-slate-300">{loan.lender || 'Bank'}</td>
                        <td className="p-4 text-slate-400">{loan.interestRate}% p.a.</td>
                        <td className="p-4 text-right text-slate-300">
                          {currencySymbol}{loan.monthlyEMI.toLocaleString()}
                        </td>
                        <td className="p-4 text-right font-extrabold text-rose-400">
                          -{currencySymbol}{loan.amount.toLocaleString()}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDeleteLoan(loan._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal to Add Loan */}
          {showLoanModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">Add Loan Liability</h3>
                  <button onClick={() => setShowLoanModal(false)} className="text-slate-400 hover:text-white text-sm">
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddLoan} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Loan Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. HDFC Car Loan"
                      value={loanTitle}
                      onChange={(e) => setLoanTitle(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Lender Bank</label>
                      <input
                        type="text"
                        placeholder="HDFC / SBI"
                        value={loanLender}
                        onChange={(e) => setLoanLender(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Outstanding ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="280000"
                        value={loanAmount}
                        onChange={(e) => setLoanAmount(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Interest % p.a.</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="8.5"
                        value={loanInterest}
                        onChange={(e) => setLoanInterest(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Monthly EMI ({currencySymbol})</label>
                      <input
                        type="number"
                        placeholder="9800"
                        value={loanEMI}
                        onChange={(e) => setLoanEMI(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowLoanModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-xs hover:bg-rose-400"
                    >
                      Save Loan Liability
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

export default WealthPage;
