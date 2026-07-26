import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import axiosClient from '../api/axiosClient';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetTokenDemo, setResetTokenDemo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const { data } = await axiosClient.post('/auth/forgot-password', { email });
      setSent(true);
      if (data.resetTokenDemo) {
        setResetTokenDemo(data.resetTokenDemo);
      }
      toast.success(data.message || 'Reset code sent to email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="glass-card p-8 border-slate-800 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold text-white">Reset Password</h2>
              <p className="text-xs text-slate-400">Enter your email to receive a password reset link</p>
            </div>

            {sent ? (
              <div className="bg-slate-950 p-6 rounded-2xl border border-emerald-500/30 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">Check Your Email</h3>
                <p className="text-xs text-slate-400">
                  Instructions to reset your password have been dispatched to <span className="text-emerald-400">{email}</span>.
                </p>
                {resetTokenDemo && (
                  <div className="pt-3 border-t border-slate-800">
                    <span className="text-[11px] text-slate-400 block mb-1">Demo Quick Reset Link:</span>
                    <Link
                      to={`/reset-password/${resetTokenDemo}`}
                      className="text-xs text-emerald-400 font-bold underline break-all"
                    >
                      Click Here to Reset Password Now
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Registered Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      placeholder="demo@finhabit.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm hover:from-emerald-400 hover:to-teal-400 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'} <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="text-center pt-2 border-t border-slate-800 text-xs text-slate-400">
              Back to{' '}
              <Link to="/login" className="text-emerald-400 font-bold hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ForgotPasswordPage;
