import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { Wallet, Plus, Trash2, Edit2, Calendar, DollarSign } from 'lucide-react';
import { toast } from 'react-toastify';

const IncomePage = () => {
  const { user } = useContext(AuthContext);
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [source, setSource] = useState('Salary');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const fetchIncomes = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/income');
      setIncomes(data);
    } catch (err) {
      toast.error('Failed to fetch income entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setSource('Salary');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (inc) => {
    setEditingId(inc._id);
    setSource(inc.source);
    setAmount(inc.amount);
    setDate(new Date(inc.date).toISOString().split('T')[0]);
    setNotes(inc.notes || '');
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
        await axiosClient.put(`/income/${editingId}`, { source, amount: Number(amount), date, notes });
        toast.success('Income entry updated!');
      } else {
        await axiosClient.post('/income', { source, amount: Number(amount), date, notes });
        toast.success('Income entry added!');
      }
      setShowModal(false);
      resetForm();
      fetchIncomes();
    } catch (err) {
      toast.error('Failed to save income entry');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this income record?')) return;
    try {
      await axiosClient.delete(`/income/${id}`);
      toast.success('Income record deleted');
      fetchIncomes();
    } catch (err) {
      toast.error('Failed to delete entry');
    }
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';
  const totalIncome = incomes.reduce((acc, curr) => acc + curr.amount, 0);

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
                <Wallet className="w-6 h-6 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Income Sources Tracker</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Record salary, freelance projects, rental returns, and investment dividends
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Recorded</span>
                <p className="text-2xl font-extrabold text-emerald-400">
                  {currencySymbol}{totalIncome.toLocaleString()}
                </p>
              </div>
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Income Entry
              </button>
            </div>
          </div>

          {/* Income Table Card */}
          <div className="glass-card overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h4 className="text-sm font-bold text-white">Income Transactions History</h4>
              <span className="text-xs text-slate-400">{incomes.length} records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-4">Source Category</th>
                    <th className="p-4">Notes / Source Name</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Amount ({currencySymbol})</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {incomes.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-slate-500">
                        No income records found. Click "Add Income Entry" to record your first income!
                      </td>
                    </tr>
                  ) : (
                    incomes.map((inc) => (
                      <tr key={inc._id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-bold text-white flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                          {inc.source}
                        </td>
                        <td className="p-4 text-slate-300">{inc.notes || '—'}</td>
                        <td className="p-4 text-slate-400">{new Date(inc.date).toLocaleDateString()}</td>
                        <td className="p-4 text-right font-extrabold text-emerald-400">
                          +{currencySymbol}{inc.amount.toLocaleString()}
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenEdit(inc)}
                              className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(inc._id)}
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
                    {editingId ? 'Edit Income Entry' : 'Add New Income'}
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
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Income Source Category</label>
                    <select
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Salary">Salary</option>
                      <option value="Freelancing">Freelancing</option>
                      <option value="Business">Business</option>
                      <option value="Rent">Rent</option>
                      <option value="Interest">Interest / Dividends</option>
                      <option value="Other">Other Income</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Amount ({currencySymbol})</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 45000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Date Received</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Notes / Description (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Monthly salary from Tech Corp"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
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
                      className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400"
                    >
                      {editingId ? 'Save Changes' : 'Add Entry'}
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

export default IncomePage;
