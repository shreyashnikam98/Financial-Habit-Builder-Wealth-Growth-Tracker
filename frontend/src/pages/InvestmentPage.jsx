import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { LineChart, Plus, Trash2, Edit2, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'react-toastify';

const InvestmentPage = () => {
  const { user } = useContext(AuthContext);
  const [investments, setInvestments] = useState([]);
  const [summary, setSummary] = useState({ totalInvested: 0, totalCurrentValue: 0, netProfitLoss: 0, netProfitLossPct: 0 });
  const [loading, setLoading] = useState(true);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('Mutual Funds');
  const [amount, setAmount] = useState('');
  const [currentValue, setCurrentValue] = useState('');

  const fetchInvestments = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/investments');
      setInvestments(data.investments || []);
      if (data.summary) setSummary(data.summary);
    } catch (err) {
      toast.error('Failed to fetch investment portfolio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvestments();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setType('Mutual Funds');
    setAmount('');
    setCurrentValue('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (inv) => {
    setEditingId(inv._id);
    setName(inv.name);
    setType(inv.type);
    setAmount(inv.amount);
    setCurrentValue(inv.currentValue);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !amount || !currentValue) {
      toast.error('Please complete all investment fields');
      return;
    }

    try {
      if (editingId) {
        await axiosClient.put(`/investments/${editingId}`, {
          name,
          type,
          amount: Number(amount),
          currentValue: Number(currentValue)
        });
        toast.success('Investment updated!');
      } else {
        await axiosClient.post('/investments', {
          name,
          type,
          amount: Number(amount),
          currentValue: Number(currentValue)
        });
        toast.success('Investment added to portfolio!');
      }
      setShowModal(false);
      resetForm();
      fetchInvestments();
    } catch (err) {
      toast.error('Failed to save investment');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this investment asset record?')) return;
    try {
      await axiosClient.delete(`/investments/${id}`);
      toast.success('Investment record deleted');
      fetchInvestments();
    } catch (err) {
      toast.error('Failed to delete asset');
    }
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';
  const isNetProfit = summary.netProfitLoss >= 0;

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
                <LineChart className="w-6 h-6 text-indigo-400" />
                <h3 className="text-lg font-bold text-white">Investment Portfolio Tracker</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Track Mutual Funds, Stocks, Gold, Fixed Deposit, Crypto & Real Estate investments
              </p>
            </div>

            <button
              onClick={handleOpenAdd}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-extrabold text-xs hover:from-indigo-400 hover:to-purple-400 shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Asset Entry
            </button>
          </div>

          {/* Portfolio Summary Card Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="glass-card p-5 space-y-2">
              <span className="text-xs font-semibold text-slate-400">Total Invested Principal</span>
              <h4 className="text-2xl font-extrabold text-white">
                {currencySymbol}{summary.totalInvested.toLocaleString()}
              </h4>
            </div>

            <div className="glass-card p-5 space-y-2">
              <span className="text-xs font-semibold text-slate-400">Current Portfolio Market Value</span>
              <h4 className="text-2xl font-extrabold text-indigo-400">
                {currencySymbol}{summary.totalCurrentValue.toLocaleString()}
              </h4>
            </div>

            <div className="glass-card p-5 space-y-2">
              <span className="text-xs font-semibold text-slate-400">Net Profit / Loss</span>
              <div className="flex items-center gap-2">
                <h4 className={`text-2xl font-extrabold ${isNetProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isNetProfit ? '+' : ''}{currencySymbol}{summary.netProfitLoss.toLocaleString()}
                </h4>
                <span
                  className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                    isNetProfit
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {isNetProfit ? '▲' : '▼'} {summary.netProfitLossPct}%
                </span>
              </div>
            </div>
          </div>

          {/* Investment Table */}
          <div className="glass-card overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h4 className="text-sm font-bold text-white">Asset Portfolio Breakdown</h4>
              <span className="text-xs text-slate-400">{investments.length} asset entries</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-4">Investment Name</th>
                    <th className="p-4">Asset Type</th>
                    <th className="p-4 text-right">Invested Amount</th>
                    <th className="p-4 text-right">Current Value</th>
                    <th className="p-4 text-right">Profit / Loss</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {investments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-slate-500">
                        No investment assets added yet. Click "Add Asset Entry" to track your portfolio!
                      </td>
                    </tr>
                  ) : (
                    investments.map((inv) => {
                      const isProfit = inv.profitLoss >= 0;
                      return (
                        <tr key={inv._id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-4 font-bold text-white flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                            {inv.name}
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold text-[11px]">
                              {inv.type}
                            </span>
                          </td>
                          <td className="p-4 text-right font-bold text-slate-300">
                            {currencySymbol}{inv.amount.toLocaleString()}
                          </td>
                          <td className="p-4 text-right font-bold text-white">
                            {currencySymbol}{inv.currentValue.toLocaleString()}
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <span className={`font-extrabold ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {isProfit ? '+' : ''}{currencySymbol}{inv.profitLoss.toLocaleString()}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  isProfit ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                                }`}
                              >
                                ({inv.profitLossPct}%)
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleOpenEdit(inv)}
                                className="p-1.5 text-slate-400 hover:text-emerald-400 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(inv._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal Add / Edit */}
          {showModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">
                    {editingId ? 'Update Investment' : 'Add Investment Asset'}
                  </h3>
                  <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white text-sm">
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Asset Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Nifty 50 Mutual Fund / TCS Shares"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Asset Class Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Mutual Funds">Mutual Funds</option>
                      <option value="Stocks">Stocks / Equities</option>
                      <option value="Gold">Sovereign Gold / Bullion</option>
                      <option value="Fixed Deposit">Fixed Deposit (FD)</option>
                      <option value="Cryptocurrency">Cryptocurrency</option>
                      <option value="Real Estate">Real Estate</option>
                      <option value="Other">Other Asset</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Invested Amount ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        min="0"
                        placeholder="150000"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Current Value ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        min="0"
                        placeholder="188500"
                        value={currentValue}
                        onChange={(e) => setCurrentValue(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-bold text-xs hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-white font-bold text-xs hover:bg-indigo-400"
                    >
                      {editingId ? 'Save Changes' : 'Add To Portfolio'}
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

export default InvestmentPage;
