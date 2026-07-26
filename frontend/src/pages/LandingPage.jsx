import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import {
  TrendingUp,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Target,
  LineChart,
  Bell,
  Award,
  ArrowRight,
  Sparkles,
  PieChart,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Send,
  Building2,
  Lock,
  BarChart3,
  Flame,
  Wallet,
  Receipt,
  Landmark,
  Layers,
  CheckSquare,
  Activity
} from 'lucide-react';
import { toast } from 'react-toastify';

const LandingPage = () => {
  const location = useLocation();

  // Live Score Calculator State
  const [calcIncome, setCalcIncome] = useState(50000);
  const [calcExpenses, setCalcExpenses] = useState(28000);
  const [calcHabitDays, setCalcHabitDays] = useState(24);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const calcSavingsRatio = Math.max(0, (calcIncome - calcExpenses) / calcIncome);
  const calcHabitPct = (calcHabitDays / 30) * 100;
  const liveHealthScore = Math.min(100, Math.round(calcSavingsRatio * 40 + (calcHabitPct / 100) * 45 + 15));

  // Handle smooth scroll when navigating from external routes (e.g. /login) or clicking hash links
  useEffect(() => {
    if (location.state?.scrollTo) {
      const targetId = location.state.scrollTo;
      const elem = document.getElementById(targetId);
      if (elem) {
        setTimeout(() => {
          elem.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    } else if (window.location.hash) {
      const targetId = window.location.hash.replace('#', '');
      const elem = document.getElementById(targetId);
      if (elem) {
        setTimeout(() => {
          elem.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [location]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      toast.error('Please complete all contact form fields');
      return;
    }

    setSendingMsg(true);
    setTimeout(() => {
      setSendingMsg(false);
      toast.success('Thank you for reaching out! Our financial support team will contact you within 2 hours.');
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      {/* 1. Top Navbar */}
      <Navbar />

      {/* 2. Hero Section */}
      <section id="home" className="relative pt-12 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        {/* Glowing backdrop circle */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/15 blur-[140px] pointer-events-none rounded-full" />
        
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-emerald-500/30 text-emerald-400 text-xs font-semibold shadow-lg">
            <Sparkles className="w-4 h-4" /> Next-Gen Personal Wealth & Habit Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Build Financial Habits.<br />
            <span className="gradient-text">Watch Your Wealth Multiply.</span>
          </h1>

          <p className="text-lg text-slate-400 leading-relaxed">
            FinHabit combines income & expense tracking, daily habit building, investment portfolio monitoring, and net wealth analytics into one powerful fintech dashboard.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold text-base hover:from-emerald-400 hover:to-teal-400 shadow-xl shadow-emerald-500/25 transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              Sign In To Dashboard <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#calculator"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold text-base transition-colors flex items-center justify-center gap-2"
            >
              Test Live Health Score
            </a>
          </div>

          {/* Social Proof */}
          <div className="flex items-center justify-center gap-6 pt-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Free Demo Account</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> No Credit Card Needed</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Bank-Grade Security</span>
          </div>
        </div>

        {/* Hero Visual App Dashboard Mockup Preview */}
        <div className="mt-16 relative mx-auto max-w-5xl">
          <div className="glass-card p-6 border-slate-700/80 shadow-2xl relative overflow-hidden group">
            {/* Top Bar Mockup */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
                <span className="text-xs font-semibold text-slate-400 ml-2">FinHabit Dashboard Preview</span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 font-bold">
                Live App Sync
              </span>
            </div>

            {/* Dashboard Mock Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <span className="text-[11px] font-medium text-slate-400">Total Net Wealth</span>
                <p className="text-xl font-bold text-white mt-1">₹8,92,400</p>
                <span className="text-[11px] text-emerald-400 font-semibold">▲ +14.2% this month</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <span className="text-[11px] font-medium text-slate-400">Monthly Income</span>
                <p className="text-xl font-bold text-white mt-1">₹85,000</p>
                <span className="text-[11px] text-slate-500">Tech Corp Salary</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <span className="text-[11px] font-medium text-slate-400">Monthly Expenses</span>
                <p className="text-xl font-bold text-white mt-1">₹28,000</p>
                <span className="text-[11px] text-rose-400 font-semibold">▼ ₹9,200 Food</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <span className="text-[11px] font-medium text-slate-400">Financial Health Score</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xl font-extrabold text-emerald-400">84/100</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">Excellent</span>
                </div>
              </div>
            </div>

            {/* Habit Quick Grid Mock */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  🔥 12
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">12-Day Savings Habit Streak</h4>
                  <p className="text-[11px] text-slate-400">Save ₹500 Daily • 92% Habit Score</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold">Mon ✔</span>
                <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold">Tue ✔</span>
                <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold">Wed ✔</span>
                <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold">Thu ✔</span>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 text-xs font-bold">Fri Today</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Distinct Section 1: FEATURES (App Highlights & Unique Selling Points) */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Platform Highlights</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Why FinHabit Is Built Different</h2>
          <p className="text-slate-400 text-sm">
            Core features designed to replace manual spreadsheets with automated discipline, visual feedback, and real-time net worth intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Feature 1 */}
          <div className="glass-card p-6 border-slate-800 hover:border-emerald-500/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Daily Financial Habit Tracker</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Track custom financial habits with a 7-day completion matrix, daily check-ins, and calculated Habit Score percentages.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="glass-card p-6 border-slate-800 hover:border-blue-500/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Net Wealth Engine</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Automatic formula execution (Net Wealth = Savings + Investments - Loans) with 6-month visual trajectory charts.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="glass-card p-6 border-slate-800 hover:border-purple-500/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Financial Health Score</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Algorithmic rating (0-100) evaluating savings ratio, habit consistency, and portfolio diversification.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="glass-card p-6 border-slate-800 hover:border-amber-500/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Smart Budget Alerts</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Category expenditure limits with progress bars that turn yellow/red and trigger instant in-app alerts upon overspending.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="glass-card p-6 border-slate-800 hover:border-indigo-500/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Goal Progress Tracking</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Set milestones like Emergency Reserves, EV Cars, and Vacations with progress bars and one-click deposit additions.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="glass-card p-6 border-slate-800 hover:border-teal-500/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
              <LineChart className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Multi-Asset Portfolio</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Track Mutual Funds, Stocks, Gold, FD, Crypto & Real Estate with auto-calculated profit/loss badges (+Green / -Red).
            </p>
          </div>

          {/* Feature 7 */}
          <div className="glass-card p-6 border-slate-800 hover:border-amber-400/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Savings Streak Rewards</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Build momentum with streak counters that reward consecutive days of disciplined habit completion.
            </p>
          </div>

          {/* Feature 8 */}
          <div className="glass-card p-6 border-slate-800 hover:border-pink-500/50 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center font-bold">
              <PieChart className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Interactive Recharts</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              High-resolution Pie, Donut, Bar, and Line charts powered by Recharts for clear visual financial breakdown.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Distinct Section 2: MODULES (Application Core Workspace Modules) */}
      <section id="modules" className="py-20 bg-slate-900/40 border-t border-slate-800/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-widest">Application Architecture</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">10 Specialized Workspaces</h2>
            <p className="text-slate-400 text-sm">
              Each module inside the authenticated FinHabit app is built with dedicated tools, modals, and charts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {/* Module 1 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                Module 01
              </span>
              <h4 className="text-base font-bold text-white">Dashboard</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Central command center showing total net wealth, monthly cash flow, health score ring, and daily habit check-ins.
              </p>
            </div>

            {/* Module 2 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">
                Module 02
              </span>
              <h4 className="text-base font-bold text-white">Income Manager</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Add, edit, and categorize income streams (Salary, Freelancing, Business, Rental income, Dividends).
              </p>
            </div>

            {/* Module 3 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-400">
                Module 03
              </span>
              <h4 className="text-base font-bold text-white">Expense Manager</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Log expenditures across Food, Travel, Shopping, Bills, Medical, and Education with automated budget checks.
              </p>
            </div>

            {/* Module 4 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                Module 04
              </span>
              <h4 className="text-base font-bold text-white">Habit Builder</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Configure custom financial habits, track 7-day completion matrices, and calculate habit adherence scores.
              </p>
            </div>

            {/* Module 5 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-500/20 text-purple-400">
                Module 05
              </span>
              <h4 className="text-base font-bold text-white">Financial Goals</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Set milestones with preset templates (Emergency Fund, EV Car, House Down Payment), track progress %, and add funds.
              </p>
            </div>

            {/* Module 6 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                Module 06
              </span>
              <h4 className="text-base font-bold text-white">Wealth Tracker</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Formula calculation manager (Savings + Investments − Loans) with active loan liability & EMI tracking.
              </p>
            </div>

            {/* Module 7 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-teal-500/20 text-teal-400">
                Module 07
              </span>
              <h4 className="text-base font-bold text-white">Investments</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Portfolio tracker for Mutual Funds, Stocks, Sovereign Gold, Crypto, and FD with auto profit/loss calculations.
              </p>
            </div>

            {/* Module 8 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                Module 08
              </span>
              <h4 className="text-base font-bold text-white">Budget Planner</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Define monthly category spending caps (Food, Shopping, Travel) with visual over-budget limit progress bars.
              </p>
            </div>

            {/* Module 9 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-pink-500/20 text-pink-400">
                Module 09
              </span>
              <h4 className="text-base font-bold text-white">Reports</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Interactive Pie, Donut, and Bar charts evaluating category spending distribution and monthly cash flows.
              </p>
            </div>

            {/* Module 10 */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-colors">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                Module 10
              </span>
              <h4 className="text-base font-bold text-white">Notifications</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Centralized alert feed capturing budget warnings, daily habit reminders, and goal completion milestones.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Live Financial Health Score Calculator Widget */}
      <section id="calculator" className="py-20 bg-slate-900/50 border-y border-slate-800/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Interactive Calculator</span>
              <h2 className="text-3xl font-extrabold text-white mt-2 mb-4">
                Calculate Your Financial Health Score Right Now
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Our proprietary algorithm computes your Financial Score out of 100 based on savings discipline, habit consistency, and budget adherence. Adjust the sliders to test!
              </p>

              <div className="space-y-6 bg-slate-950/80 p-6 rounded-2xl border border-slate-800">
                {/* Slider 1 */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-slate-300">Monthly Income: ₹{calcIncome.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="20000"
                    max="200000"
                    step="5000"
                    value={calcIncome}
                    onChange={(e) => setCalcIncome(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Slider 2 */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-slate-300">Monthly Expenses: ₹{calcExpenses.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="150000"
                    step="2000"
                    value={calcExpenses}
                    onChange={(e) => setCalcExpenses(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Slider 3 */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-slate-300">Habit Completion: {calcHabitDays} / 30 Days ({Math.round(calcHabitPct)}%)</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    value={calcHabitDays}
                    onChange={(e) => setCalcHabitDays(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Score Output Ring Box */}
            <div className="glass-card p-10 flex flex-col items-center justify-center text-center relative border-emerald-500/30">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Your Estimated Score</span>
              
              <div className="w-44 h-44 rounded-full border-8 border-emerald-500/20 border-t-emerald-400 flex flex-col items-center justify-center shadow-2xl relative">
                <span className="text-5xl font-extrabold text-white">{liveHealthScore}</span>
                <span className="text-xs font-bold text-emerald-400 uppercase mt-1">out of 100</span>
              </div>

              <div className="mt-6 space-y-1">
                <h4 className="text-lg font-bold text-white">
                  {liveHealthScore >= 80 ? '🌟 Financial Rockstar' : liveHealthScore >= 60 ? '👍 Solid Foundation' : '⚠️ Improvement Needed'}
                </h4>
                <p className="text-xs text-slate-400 max-w-xs">
                  {liveHealthScore >= 80
                    ? 'Excellent savings ratio & habit discipline! You are on fast-track wealth growth.'
                    : 'Track your daily financial habits in FinHabit to boost your score to 80+!'}
                </p>
              </div>

              <Link
                to="/login"
                className="mt-6 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all"
              >
                Sign In To Save Score
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Simple & Effective Process</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">How FinHabit Works In 4 Steps</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative">
            <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-sm flex items-center justify-center mb-4">1</span>
            <h4 className="text-base font-bold text-white mb-2">Create Free Account</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Sign up in 30 seconds with email & password. Instant access to demo data.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative">
            <span className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 font-extrabold text-sm flex items-center justify-center mb-4">2</span>
            <h4 className="text-base font-bold text-white mb-2">Log Income & Expenses</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Categorize your monthly cash flow and set category budget warnings.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative">
            <span className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 font-extrabold text-sm flex items-center justify-center mb-4">3</span>
            <h4 className="text-base font-bold text-white mb-2">Build Daily Habits</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Check off daily habits, build streaks, and auto-compute your Habit Score.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative">
            <span className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-400 font-extrabold text-sm flex items-center justify-center mb-4">4</span>
            <h4 className="text-base font-bold text-white mb-2">Grow Net Wealth</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Track investment profits, achieve goals, and watch your net worth multiply.</p>
          </div>
        </div>
      </section>

      {/* 7. About Us Section */}
      <section id="about" className="py-20 bg-slate-900/40 border-t border-slate-800/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">About FinHabit</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Empowering Disciplined Wealth Creation</h2>
            <p className="text-slate-400 text-sm">
              We believe that true wealth is not created overnight—it is built through consistent daily financial habits, smart budget management, and long-term asset tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-8 space-y-4 border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Our Mission</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                To provide individuals with intuitive, visual tools that transform financial tracking from a tedious chore into an engaging, daily habit builder.
              </p>
            </div>

            <div className="glass-card p-8 space-y-4 border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Bank-Grade Privacy</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Your data is strictly private. We use 256-bit JWT authentication and encrypted data storage to ensure your net wealth metrics remain 100% secure.
              </p>
            </div>

            <div className="glass-card p-8 space-y-4 border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Data-Driven Results</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Our algorithmic Financial Health Score gives users an objective rating (0-100) to guide savings discipline and investment allocation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Contact Us Section */}
      <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Get In Touch</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">We're Here To Help You Grow</h2>
          <p className="text-slate-400 text-sm">Have questions about setting up your habit tracker or portfolio? Send us a message!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Contact Info Cards */}
          <div className="space-y-6">
            <div className="glass-card p-6 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Support Email</h4>
                <p className="text-xs text-slate-400 mt-1">Direct support desk for all technical & account inquiries</p>
                <a href="mailto:support@finhabit.com" className="text-sm font-bold text-emerald-400 mt-2 block hover:underline">
                  support@finhabit.com
                </a>
              </div>
            </div>

            <div className="glass-card p-6 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">24/7 Helpline</h4>
                <p className="text-xs text-slate-400 mt-1">Available for registered users needing priority assistance</p>
                <span className="text-sm font-bold text-blue-400 mt-2 block">
                  +1 (800) 555-HABIT
                </span>
              </div>
            </div>

            <div className="glass-card p-6 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Global Headquarters</h4>
                <p className="text-xs text-slate-400 mt-1">FinHabit Financial Technologies Inc., Financial District Suite 400</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="glass-card p-8 border-slate-800">
            <h3 className="text-xl font-bold text-white mb-6">Send Us A Message</h3>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="Alex Morgan"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Your Email</label>
                <input
                  type="email"
                  required
                  placeholder="alex@example.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Message</label>
                <textarea
                  required
                  rows="4"
                  placeholder="How can we help you achieve your financial goals?"
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500 custom-scrollbar"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={sendingMsg}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> {sendingMsg ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 9. Stats Section */}
      <section className="py-16 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <span className="text-3xl sm:text-4xl font-extrabold text-white gradient-text">₹2.4Cr+</span>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Wealth Tracked</p>
            </div>
            <div>
              <span className="text-3xl sm:text-4xl font-extrabold text-white gradient-text">94%</span>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Habit Adherence Rate</p>
            </div>
            <div>
              <span className="text-3xl sm:text-4xl font-extrabold text-white gradient-text">10,000+</span>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Active Savers</p>
            </div>
            <div>
              <span className="text-3xl sm:text-4xl font-extrabold text-white gradient-text">4.9/5</span>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">User Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;
