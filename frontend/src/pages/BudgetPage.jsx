import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { Landmark, AlertTriangle, CheckCircle2, Edit2 } from 'lucide-react';
import { toast } from 'react-toastify';

const BudgetPage = () => {
  const { user } = useContext(AuthContext);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [budgetAmount, setBudgetAmount] = useState('');

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/budgets');
      setBudgets(data);
    } catch (err) {
      toast.error('Failed to fetch budgets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleOpenModal = (b) => {
    setSelectedCategory(b.category);
    setBudgetAmount(b.budgetAmount || '');
    setShowModal(true);
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!budgetAmount || budgetAmount < 0) {
      toast.error('Please enter a valid budget amount');
      return;
    }

    try {
      await axiosClient.post('/budgets', {
        category: selectedCategory,
        budgetAmount: Number(budgetAmount)
      });
      toast.success(`Budget limit set for ${selectedCategory}!`);
      setShowModal(false);
      fetchBudgets();
    } catch (err) {
      toast.error('Failed to update budget limit');
    }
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
                <Landmark className="w-6 h-6 text-amber-400" />
                <h3 className="text-lg font-bold text-white">Monthly Category Budget Planner</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Configure spending caps for Food, Bills, Travel, and Shopping to prevent overspending
              </p>
            </div>
          </div>

          {/* Budget Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {budgets.map((b) => {
              const spent = b.spentAmount || 0;
              const limit = b.budgetAmount || 0;
              const pct = limit > 0 ? Math.min(200, Math.round((spent / limit) * 100)) : 0;
              const isExceeded = limit > 0 && spent > limit;
              const isWarning = limit > 0 && pct >= 80 && !isExceeded;

              return (
                <div
                  key={b.category}
                  className={`glass-card p-6 border-slate-800 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-colors ${
                    isExceeded ? 'border-rose-500/50 bg-rose-500/5' : isWarning ? 'border-amber-500/40' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                        {b.category}
                      </h4>
                      <button
                        onClick={() => handleOpenModal(b)}
                        className="p-1 text-slate-400 hover:text-emerald-400 rounded transition-colors"
                        title="Set Budget Limit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex justify-between items-baseline">
                      <span className="text-xl font-extrabold text-white">
                        {currencySymbol}{spent.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-400">
                        Limit: {limit > 0 ? `${currencySymbol}${limit.toLocaleString()}` : 'Not set'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className={isExceeded ? 'text-rose-400 font-bold' : isWarning ? 'text-amber-400' : 'text-slate-400'}>
                          {isExceeded ? 'Budget Exceeded!' : isWarning ? 'Nearing Limit' : 'On Track'}
                        </span>
                        <span className={isExceeded ? 'text-rose-400' : 'text-slate-300'}>{pct}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isExceeded
                              ? 'bg-rose-500'
                              : isWarning
                              ? 'bg-amber-400'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Remaining:{' '}
                      <span className={isExceeded ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {currencySymbol}{Math.max(0, limit - spent).toLocaleString()}
                      </span>
                    </span>
                    <button
                      onClick={() => handleOpenModal(b)}
                      className="text-amber-400 font-bold text-[11px] hover:underline"
                    >
                      Configure Cap
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Modal to Set Budget */}
          {showModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl space-y-4">
                <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
                  Set Budget Cap for {selectedCategory}
                </h3>

                <form onSubmit={handleSaveBudget} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Monthly Budget Limit ({currencySymbol})</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 8500"
                      value={budgetAmount}
                      onChange={(e) => setBudgetAmount(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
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
                      className="flex-1 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400"
                    >
                      Save Cap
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

export default BudgetPage;
