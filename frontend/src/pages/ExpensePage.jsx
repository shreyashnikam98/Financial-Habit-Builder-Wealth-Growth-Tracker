import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { Receipt, Plus, Trash2, Edit2, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const ExpensePage = () => {
  const { user } = useContext(AuthContext);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/expenses');
      setExpenses(data);
    } catch (err) {
      toast.error('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setCategory('Food');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (exp) => {
    setEditingId(exp._id);
    setCategory(exp.category);
    setAmount(exp.amount);
    setDate(new Date(exp.date).toISOString().split('T')[0]);
    setDescription(exp.description || '');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      if (editingId) {
        await axiosClient.put(`/expenses/${editingId}`, { category, amount: Number(amount), date, description });
        toast.success('Expense updated!');
      } else {
        await axiosClient.post('/expenses', { category, amount: Number(amount), date, description });
        toast.success('Expense recorded! Checked against budget limit.');
      }
      setShowModal(false);
      resetForm();
      fetchExpenses();
    } catch (err) {
      toast.error('Failed to save expense');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense record?')) return;
    try {
      await axiosClient.delete(`/expenses/${id}`);
      toast.success('Expense record deleted');
      fetchExpenses();
    } catch (err) {
      toast.error('Failed to delete entry');
    }
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';
  const totalExpense = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  // Group by category for breakdown bars
  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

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
                <Receipt className="w-6 h-6 text-rose-400" />
                <h3 className="text-lg font-bold text-white">Expense Tracker</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Track Food, Travel, Shopping, Bills, Medical, and Education expenditures
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Recorded</span>
                <p className="text-2xl font-extrabold text-rose-400">
                  {currencySymbol}{totalExpense.toLocaleString()}
                </p>
              </div>
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-xs hover:from-rose-400 hover:to-pink-400 shadow-lg shadow-rose-500/20 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Expense
              </button>
            </div>
          </div>

          {/* Category Quick Breakdown Pills */}
          {Object.keys(categoryTotals).length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {Object.entries(categoryTotals).map(([cat, amt]) => (
                <div key={cat} className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">{cat}</span>
                  <p className="text-sm font-bold text-white mt-0.5">
                    {currencySymbol}{amt.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Expenses Table Card */}
          <div className="glass-card overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h4 className="text-sm font-bold text-white">Expense History Log</h4>
              <span className="text-xs text-slate-400">{expenses.length} records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-4">Category</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Amount ({currencySymbol})</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {expenses.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-slate-500">
                        No expenses recorded yet. Click "Add Expense" to track your spending!
                      </td>
                    </tr>
                  ) : (
                    expenses.map((exp) => (
                      <tr key={exp._id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-bold text-white flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                          {exp.category}
                        </td>
                        <td className="p-4 text-slate-300">{exp.description || '—'}</td>
                        <td className="p-4 text-slate-400">{new Date(exp.date).toLocaleDateString()}</td>
                        <td className="p-4 text-right font-extrabold text-rose-400">
                          -{currencySymbol}{exp.amount.toLocaleString()}
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenEdit(exp)}
                              className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(exp._id)}
                              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal for Add / Edit */}
          {showModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">
                    {editingId ? 'Edit Expense Record' : 'Record Expense'}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-slate-400 hover:text-white text-sm font-bold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Expense Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="Food">Food & Groceries</option>
                      <option value="Travel">Travel & Fuel</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Bills">Bills & Utilities</option>
                      <option value="Medical">Medical & Health</option>
                      <option value="Education">Education</option>
                      <option value="Other">Other Expenses</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Amount ({currencySymbol})</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 1500"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Date</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Description (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Supermarket grocery shopping"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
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
                      className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-xs hover:bg-rose-400"
                    >
                      {editingId ? 'Save Changes' : 'Record Expense'}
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

export default ExpensePage;
