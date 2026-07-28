import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { Sparkles, TrendingUp, Sliders, Calendar, ArrowUpRight } from 'lucide-react';

const FutureSelfSimulator = ({
  startingNetWealth = 500000,
  monthlyIncome = 85000,
  defaultSavingsRate = 25,
  defaultHabitScore = 80,
  currencySymbol = '₹'
}) => {
  const [savingsRate, setSavingsRate] = useState(defaultSavingsRate);
  const [annualReturn, setAnnualReturn] = useState(8);
  const [habitConsistency, setHabitConsistency] = useState(defaultHabitScore);

  // Live recalculation using compound interest math
  const projectionData = useMemo(() => {
    const monthsTotal = 120; // 10 years
    const baseWealth = Math.max(10000, startingNetWealth);

    // Monthly contribution
    const monthlyContribution = Math.round((monthlyIncome * savingsRate) / 100);

    // Habit consistency multiplier (e.g. 100% consistency = 1.2x boost, 0% = 0.8x)
    const habitMultiplier = 0.8 + 0.4 * (habitConsistency / 100);
    const effectiveAnnualRate = (annualReturn / 100) * habitMultiplier;
    const monthlyRate = effectiveAnnualRate / 12;

    let currentWealth = baseWealth;
    const dataPoints = [];

    // Starting Point
    dataPoints.push({
      year: 'Now',
      month: 0,
      wealth: Math.round(currentWealth)
    });

    for (let m = 1; m <= monthsTotal; m++) {
      currentWealth = currentWealth * (1 + monthlyRate) + monthlyContribution;

      // Sample every year
      if (m % 12 === 0) {
        const yearNum = m / 12;
        dataPoints.push({
          year: `Yr ${yearNum}`,
          month: m,
          wealth: Math.round(currentWealth)
        });
      }
    }

    return {
      chartData: dataPoints,
      yr1: dataPoints.find((d) => d.month === 12)?.wealth || 0,
      yr5: dataPoints.find((d) => d.month === 60)?.wealth || 0,
      yr10: dataPoints.find((d) => d.month === 120)?.wealth || 0,
      monthlyContribution
    };
  }, [startingNetWealth, monthlyIncome, savingsRate, annualReturn, habitConsistency]);

  return (
    <div className="glass-card p-6 space-y-6 bg-gradient-to-br from-slate-900/90 via-slate-900 to-slate-950 border-emerald-500/30 shadow-2xl">
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-emerald-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">Project Your Future Wealth</h3>
            <p className="text-xs text-slate-400">
              Interactive "Future Self" compound simulator based on your habits and savings.
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5" /> Real-time Math Simulation
        </span>
      </div>

      {/* 3 Projected Summary Milestone Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">1 Year Projection</span>
          <h4 className="text-xl font-extrabold text-white mt-1">
            {currencySymbol}{projectionData.yr1.toLocaleString()}
          </h4>
          <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> Near-term compounding
          </span>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">5 Year Projection</span>
          <h4 className="text-xl font-extrabold text-teal-400 mt-1">
            {currencySymbol}{projectionData.yr5.toLocaleString()}
          </h4>
          <span className="text-[10px] text-teal-400 font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> Medium-term wealth growth
          </span>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/5">
          <span className="text-[11px] font-extrabold text-emerald-400 uppercase tracking-wider">10 Year Projection</span>
          <h4 className="text-2xl font-black text-emerald-400 mt-1">
            {currencySymbol}{projectionData.yr10.toLocaleString()}
          </h4>
          <span className="text-[10px] text-emerald-300 font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> Exponential Habit Freedom
          </span>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
        {/* Slider 1: Monthly Savings Rate */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300">Monthly Savings Rate</span>
            <span className="font-extrabold text-emerald-400">{savingsRate}%</span>
          </div>
          <input
            type="range"
            min="5"
            max="80"
            step="1"
            value={savingsRate}
            onChange={(e) => setSavingsRate(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>5%</span>
            <span>Est: {currencySymbol}{projectionData.monthlyContribution.toLocaleString()}/mo</span>
            <span>80%</span>
          </div>
        </div>

        {/* Slider 2: Annual Investment Return */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300">Expected Annual Return</span>
            <span className="font-extrabold text-teal-400">{annualReturn}% p.a.</span>
          </div>
          <input
            type="range"
            min="1"
            max="20"
            step="0.5"
            value={annualReturn}
            onChange={(e) => setAnnualReturn(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>1% (FD)</span>
            <span>8% (Index)</span>
            <span>20% (Equity)</span>
          </div>
        </div>

        {/* Slider 3: Habit Consistency */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300">Habit Consistency Boost</span>
            <span className="font-extrabold text-amber-400">{habitConsistency}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={habitConsistency}
            onChange={(e) => setHabitConsistency(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>Low Discipline</span>
            <span>Consistency Multiplier</span>
            <span>100% Streak</span>
          </div>
        </div>
      </div>

      {/* Live Chart */}
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={projectionData.chartData}>
            <defs>
              <linearGradient id="wealthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `${currencySymbol}${(v / 100000).toFixed(1)}L`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
              formatter={(val) => [`${currencySymbol}${Number(val).toLocaleString()}`, 'Projected Wealth']}
            />
            <Area
              type="monotone"
              dataKey="wealth"
              stroke="#10b981"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#wealthGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default FutureSelfSimulator;
