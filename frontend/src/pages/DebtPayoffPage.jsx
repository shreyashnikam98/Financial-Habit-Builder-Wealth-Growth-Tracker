import React, { useState, useEffect, useContext } from 'react';
import AppSidebar from '../components/common/AppSidebar';
import AppHeader from '../components/common/AppHeader';
import { AuthContext } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import {
  Layers,
  Flame,
  Zap,
  TrendingDown,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { toast } from 'react-toastify';

const DebtPayoffPage = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [debts, setDebts] = useState([]);
  const [strategy, setStrategy] = useState('avalanche'); // 'snowball' or 'avalanche'
  const [extraPayment, setExtraPayment] = useState(5000);

  // Add Debt Modal state
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [lender, setLender] = useState('');
  const [amount, setAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [monthlyEMI, setMonthlyEMI] = useState('');

  const fetchDebts = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/wealth');
      const loans = data?.loans || [];
      setDebts(loans);
    } catch (err) {
      toast.error('Failed to load debt records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  const handleAddDebt = async (e) => {
    e.preventDefault();
    if (!title || !amount || amount <= 0) {
      toast.error('Please enter valid loan title and amount');
      return;
    }

    try {
      await axiosClient.post('/wealth/loans', {
        title,
        lender,
        amount: Number(amount),
        interestRate: Number(interestRate || 0),
        monthlyEMI: Number(monthlyEMI || 0)
      });
      toast.success('Debt record added!');
      setShowModal(false);
      setTitle('');
      setLender('');
      setAmount('');
      setInterestRate('');
      setMonthlyEMI('');
      fetchDebts();
    } catch (err) {
      toast.error('Failed to add debt record');
    }
  };

  const handleDeleteDebt = async (id) => {
    if (!window.confirm('Remove this debt record?')) return;
    try {
      await axiosClient.delete(`/wealth/loans/${id}`);
      toast.success('Debt record removed');
      fetchDebts();
    } catch (err) {
      toast.error('Failed to remove debt record');
    }
  };

  const currencySymbol = user?.currency === 'USD' ? '$' : user?.currency === 'EUR' ? '€' : '₹';

  // Calculate Payoff Strategy Math
  const calculatePayoffSchedule = () => {
    if (!debts || debts.length === 0) {
      return { orderedDebts: [], totalMonths: 0, totalInterestPaid: 0, totalInterestSaved: 0, monthsSaved: 0 };
    }

    // Clone list
    let list = debts.map((d) => ({
      id: d._id,
      title: d.title,
      balance: Number(d.amount),
      rate: Number(d.interestRate || 0),
      minPayment: Number(d.monthlyEMI || Math.round(d.amount * 0.03)),
      paidOffMonth: 0,
      totalInterest: 0
    }));

    // Sort strategy
    if (strategy === 'snowball') {
      // Smallest balance first
      list.sort((a, b) => a.balance - b.balance);
    } else {
      // Avalanche: Highest interest rate first
      list.sort((a, b) => b.rate - a.rate);
    }

    // Simulate baseline minimum payment trajectory
    let minSimList = debts.map((d) => ({
      balance: Number(d.amount),
      rate: Number(d.interestRate || 0),
      minPayment: Number(d.monthlyEMI || Math.round(d.amount * 0.03))
    }));

    let baselineMonths = 0;
    let baselineInterest = 0;
    let activeMin = true;
    while (activeMin && baselineMonths < 360) {
      baselineMonths++;
      let anyRemaining = false;
      minSimList.forEach((d) => {
        if (d.balance > 0) {
          anyRemaining = true;
          const monthlyInterest = (d.balance * (d.rate / 100)) / 12;
          baselineInterest += monthlyInterest;
          const principalPayment = Math.min(d.balance, Math.max(1, d.minPayment - monthlyInterest));
          d.balance -= principalPayment;
        }
      });
      if (!anyRemaining) activeMin = false;
    }

    // Simulate Selected Strategy + Extra Payment
    let month = 0;
    let totalStrategyInterest = 0;
    let simActive = true;

    while (simActive && month < 360) {
      month++;
      let availableExtra = Number(extraPayment || 0);
      let remainingActiveDebts = 0;

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item.balance > 0) {
          remainingActiveDebts++;
          const monthlyInterest = (item.balance * (item.rate / 100)) / 12;
          item.totalInterest += monthlyInterest;
          totalStrategyInterest += monthlyInterest;

          let payment = item.minPayment;
          // Apply extra payment to top prioritized target
          let isTarget = list.findIndex((x) => x.balance > 0) === i;
          if (isTarget && availableExtra > 0) {
            payment += availableExtra;
            availableExtra = 0;
          }

          const actualPayment = Math.min(item.balance + monthlyInterest, payment);
          const principal = actualPayment - monthlyInterest;
          item.balance = Math.max(0, item.balance - principal);

          if (item.balance === 0 && item.paidOffMonth === 0) {
            item.paidOffMonth = month;
          }
        }
      }

      if (remainingActiveDebts === 0) simActive = false;
    }

    const totalInterestSaved = Math.max(0, Math.round(baselineInterest - totalStrategyInterest));
    const monthsSaved = Math.max(0, baselineMonths - month);

    return {
      orderedDebts: list,
      totalMonths: month,
      totalInterestPaid: Math.round(totalStrategyInterest),
      totalInterestSaved,
      monthsSaved
    };
  };

  const scheduleResults = calculatePayoffSchedule();

  const getFutureDate = (months) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toLocaleDateString('default', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader />

        <main className="p-8 space-y-8 flex-1 overflow-y-auto">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-2xl border border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center font-bold shadow-lg shadow-rose-500/20">
                  <Layers className="w-6 h-6 text-slate-950" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white">Debt Payoff Planner</h2>
                  <p className="text-xs text-slate-400">
                    Accelerate your freedom with Snowball or Avalanche debt reduction strategies.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-xs hover:bg-rose-400 transition-all flex items-center gap-1.5 shadow-lg shadow-rose-500/20"
            >
              <Plus className="w-4 h-4" /> Add Debt / Loan
            </button>
          </div>

          {/* Strategy Controls & Extra Payment Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Strategy Toggle */}
            <div className="glass-card p-5 space-y-3 md:col-span-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Payoff Strategy</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setStrategy('avalanche')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    strategy === 'avalanche'
                      ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold flex items-center gap-1.5 text-emerald-400">
                      <Zap className="w-4 h-4" /> Avalanche Strategy
                    </span>
                    {strategy === 'avalanche' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Pay highest interest rate debt first. Saves maximum money on interest.
                  </p>
                </button>

                <button
                  onClick={() => setStrategy('snowball')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    strategy === 'snowball'
                      ? 'bg-cyan-500/10 border-cyan-500 text-white shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold flex items-center gap-1.5 text-cyan-400">
                      <Flame className="w-4 h-4" /> Snowball Strategy
                    </span>
                    {strategy === 'snowball' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Pay smallest balance first. Builds psychological motivation with quick wins.
                  </p>
                </button>
              </div>
            </div>

            {/* Extra Monthly Payment Slider */}
            <div className="glass-card p-5 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-slate-400 uppercase">Extra Monthly Payment</span>
                  <span className="text-base font-extrabold text-emerald-400">
                    +{currencySymbol}{Number(extraPayment).toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Added to your minimum EMI every month</p>
              </div>

              <input
                type="range"
                min="0"
                max="50000"
                step="500"
                value={extraPayment}
                onChange={(e) => setExtraPayment(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />

              <div className="flex justify-between text-[10px] text-slate-500">
                <span>{currencySymbol}0</span>
                <span>{currencySymbol}25,000</span>
                <span>{currencySymbol}50,000</span>
              </div>
            </div>
          </div>

          {/* Results Summary Metrics */}
          {debts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="glass-card p-5 space-y-2 border-emerald-500/30">
                <span className="text-xs font-semibold text-slate-400">Debt Free Date</span>
                <h3 className="text-2xl font-black text-emerald-400">
                  {getFutureDate(scheduleResults.totalMonths)}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Fully debt free in <span className="text-white font-bold">{scheduleResults.totalMonths} months</span>
                </p>
              </div>

              <div className="glass-card p-5 space-y-2 border-cyan-500/30">
                <span className="text-xs font-semibold text-slate-400">Total Interest Saved</span>
                <h3 className="text-2xl font-black text-cyan-400">
                  {currencySymbol}{scheduleResults.totalInterestSaved.toLocaleString()}
                </h3>
                <p className="text-[11px] text-slate-400">Compared to minimum payments only</p>
              </div>

              <div className="glass-card p-5 space-y-2 border-purple-500/30">
                <span className="text-xs font-semibold text-slate-400">Time Saved</span>
                <h3 className="text-2xl font-black text-purple-400">
                  {Math.floor(scheduleResults.monthsSaved / 12) > 0
                    ? `${Math.floor(scheduleResults.monthsSaved / 12)} yrs ${scheduleResults.monthsSaved % 12} mos`
                    : `${scheduleResults.monthsSaved} months`}
                </h3>
                <p className="text-[11px] text-slate-400">Faster payoff velocity</p>
              </div>
            </div>
          )}

          {/* Debt Timeline & Payoff Order */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Projected Payoff Timeline</h3>
                <p className="text-xs text-slate-400">
                  Priority order under <span className="capitalize text-emerald-400 font-bold">{strategy}</span> strategy
                </p>
              </div>
            </div>

            {debts.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-white">No Active Debts Tracked!</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Add your credit cards, car loans, or personal loans to simulate your exact debt freedom date.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {scheduleResults.orderedDebts.map((item, index) => {
                  const maxMonths = scheduleResults.totalMonths || 12;
                  const pct = Math.min(100, Math.max(10, Math.round((item.paidOffMonth / maxMonths) * 100)));

                  return (
                    <div key={item.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-lg bg-slate-800 text-emerald-400 font-extrabold flex items-center justify-center text-xs border border-slate-700">
                            #{index + 1}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-white">{item.title}</h4>
                            <span className="text-[11px] text-slate-400">
                              Balance: <span className="text-rose-400 font-bold">{currencySymbol}{item.balance.toLocaleString()}</span> | Rate:{' '}
                              <span className="text-amber-400 font-bold">{item.rate}% p.a.</span> | Min EMI:{' '}
                              <span className="text-slate-200">{currencySymbol}{item.minPayment.toLocaleString()}</span>
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-extrabold text-emerald-400 block">
                            Paid off by {getFutureDate(item.paidOffMonth)}
                          </span>
                          <span className="text-[11px] text-slate-500">Duration: {item.paidOffMonth} months</span>
                        </div>
                      </div>

                      {/* Visual Timeline Bar */}
                      <div className="space-y-1">
                        <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-700">
                          <div
                            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Debt List Table */}
          <div className="glass-card overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h4 className="text-sm font-bold text-white">Tracked Loan Accounts</h4>
              <span className="text-xs text-slate-400">{debts.length} total loans</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-4">Loan Title</th>
                    <th className="p-4">Lender</th>
                    <th className="p-4">Interest Rate</th>
                    <th className="p-4 text-right">Min Monthly EMI</th>
                    <th className="p-4 text-right">Total Balance</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {debts.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-slate-500">
                        No loans registered yet.
                      </td>
                    </tr>
                  ) : (
                    debts.map((d) => (
                      <tr key={d._id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-bold text-white">{d.title}</td>
                        <td className="p-4 text-slate-300">{d.lender || 'Bank'}</td>
                        <td className="p-4 text-amber-400 font-bold">{d.interestRate}%</td>
                        <td className="p-4 text-right text-slate-300">
                          {currencySymbol}{d.monthlyEMI?.toLocaleString() || '0'}
                        </td>
                        <td className="p-4 text-right font-extrabold text-rose-400">
                          {currencySymbol}{d.amount?.toLocaleString()}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDeleteDebt(d._id)}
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

          {/* Add Loan Modal */}
          {showModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">Add Debt Account</h3>
                  <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white text-sm">
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddDebt} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Loan / Credit Card Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ICICI Credit Card"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Lender Name</label>
                      <input
                        type="text"
                        placeholder="ICICI / HDFC"
                        value={lender}
                        onChange={(e) => setLender(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Outstanding ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="150000"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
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
                        placeholder="14.5"
                        value={interestRate}
                        onChange={(e) => setInterestRate(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Min Monthly EMI ({currencySymbol})</label>
                      <input
                        type="number"
                        placeholder="4500"
                        value={monthlyEMI}
                        onChange={(e) => setMonthlyEMI(e.target.value)}
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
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
                      className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-xs hover:bg-rose-400"
                    >
                      Save Debt Account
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

export default DebtPayoffPage;
