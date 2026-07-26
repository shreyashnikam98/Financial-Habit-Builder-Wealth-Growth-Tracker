import React from 'react';
import { TrendingUp, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-slate-950" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">FinHabit</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Empowering individuals to master personal finance, build disciplined daily financial habits, and accelerate long-term net wealth growth.
            </p>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Core Modules</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#modules" className="hover:text-emerald-400 transition-colors">Habit Builder & Streak Counter</a></li>
              <li><a href="#modules" className="hover:text-emerald-400 transition-colors">Net Wealth & Liability Tracker</a></li>
              <li><a href="#modules" className="hover:text-emerald-400 transition-colors">Investment Portfolio Manager</a></li>
              <li><a href="#modules" className="hover:text-emerald-400 transition-colors">Budget Alert System</a></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Resources & Support</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#how-it-works" className="hover:text-emerald-400 transition-colors">Financial Health Score Guide</a></li>
              <li><a href="#about" className="hover:text-emerald-400 transition-colors">Security & Privacy</a></li>
              <li><a href="#contact" className="hover:text-emerald-400 transition-colors">Help Center</a></li>
              <li><a href="#contact" className="hover:text-emerald-400 transition-colors">Contact Support</a></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Security & Assurance</h4>
            <div className="flex items-center gap-2 text-xs text-slate-300 mb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>256-Bit Bank-Grade JWT Encryption</span>
            </div>
            <p className="text-xs text-slate-500">
              Your financial data is encrypted and strictly private. We never sell or share your data.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FinHabit Inc. All rights reserved.</p>
          <div className="flex items-center gap-1 mt-2 sm:mt-0">
            <span>Built with precision & passion for wealth creation</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
