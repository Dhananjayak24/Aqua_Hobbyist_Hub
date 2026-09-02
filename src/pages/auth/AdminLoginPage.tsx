import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Shield, Lock, Mail, AlertCircle, RefreshCw, KeyRound, ArrowLeft } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, isAuthenticated, role } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isDev = Boolean((import.meta as any).env?.DEV);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If already authenticated as admin, redirect
  React.useEffect(() => {
    if (isAuthenticated && role === 'ADMIN') {
      navigate('/admin');
    }
  }, [isAuthenticated, role, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    const res = await loginAdmin(email, password);
    setIsLoading(false);

    if (res.success) {
      showToast({
        type: 'success',
        title: 'Admin Access Granted',
        message: 'Welcome to the Aqua Hobbyists Hub Master Admin Portal.',
      });
      navigate('/admin');
    } else {
      setErrorMsg(res.error || 'Invalid admin credentials.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full glass-panel-glow rounded-3xl p-8 border-cyanGlow/40 shadow-2xl shadow-cyan-950/80 space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyanGlow to-aqua-700 p-0.5 mx-auto flex items-center justify-center shadow-glow-cyan">
            <div className="w-full h-full bg-ocean-950 rounded-[14px] flex items-center justify-center">
              <Shield className="w-7 h-7 text-cyanGlow" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white font-heading">
            Admin Portal Access
          </h2>
          <p className="text-xs text-slate-400">
            Secure administrative control & verification management
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dkulal26@gmail.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Admin Password
              </label>
              <Link
                to="/auth/forgot-password"
                className="text-[11px] text-aqua-400 hover:text-cyanGlow transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          {/* Dev credentials pill */}
          {isDev && (
            <div className="p-3 rounded-xl bg-ocean-950/90 border border-ocean-700/80 text-[11px] text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 text-cyanGlow font-semibold">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Development Admin Credentials:</span>
              </div>
              <p>Email: <span className="font-mono text-slate-200">dkulal26@gmail.com</span></p>
              <p>Password: <span className="font-mono text-slate-200">AaAaBbBb22##</span></p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>Enter Admin Portal</span>
              </>
            )}
          </button>
        </form>

        {/* Footer Navigation */}
        <div className="pt-4 border-t border-ocean-800/80 flex items-center justify-between text-xs text-slate-400">
          <Link
            to="/"
            className="hover:text-white flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </Link>
          <Link
            to="/auth/forgot-password"
            className="text-aqua-400 hover:text-cyanGlow transition-colors"
          >
            Reset via OTP →
          </Link>
        </div>

      </div>
    </div>
  );
};
