import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SEO } from '../../components/common/SEO';
import {
  Fish,
  Lock,
  Phone,
  ArrowRight,
  Shield,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { user, loginWithPassword, logout, isAuthenticated, role } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const isDev = Boolean((import.meta as any).env?.DEV);

  // Form State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If redirected from a protected route guard, honor the redirect destination
  React.useEffect(() => {
    const fromPath = (location.state as any)?.from?.pathname;
    if (isAuthenticated && fromPath) {
      navigate(fromPath, { replace: true });
    }
  }, [isAuthenticated, location.state, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Please enter your registered mobile number or email.');
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your account password.');
      return;
    }

    setIsLoading(true);
    const res = await loginWithPassword(identifier.trim(), password);
    setIsLoading(false);

    if (res.success && res.user) {
      showToast({
        type: 'success',
        title: 'Login Successful',
        message: `Welcome back, ${res.user.name}!`,
      });

      // Role-aware redirect
      const from = (location.state as any)?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else if (res.user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (res.user.role === 'SELLER') {
        navigate('/seller/dashboard', { replace: true });
      } else {
        navigate('/account', { replace: true });
      }
    } else {
      setErrorMsg(res.error || 'Invalid credentials. Please check your mobile/email and password.');
    }
  };

  return (
    <>
      <SEO
        title="Log In | Aqua Hobbyists Kudla"
        description="Log in with your registered mobile number and password to access your buyer account, breeder dashboard, or admin center."
      />

      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border-aqua-500/30 shadow-2xl shadow-cyan-950/80 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyanGlow to-aqua-600 p-0.5 mx-auto flex items-center justify-center shadow-glow-cyan">
              <div className="w-full h-full bg-ocean-950 rounded-[14px] flex items-center justify-center">
                <Fish className="w-6 h-6 text-cyanGlow" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white font-heading">
              Welcome to Aqua Hobbyists Hub
            </h2>
            <p className="text-xs text-slate-400">
              Log in with your registered mobile number and password
            </p>
          </div>

          {/* Active Session Card */}
          {isAuthenticated && user ? (
            <div className="p-5 rounded-2xl bg-ocean-900/90 border border-aqua-500/40 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-aqua-500/20 text-cyanGlow flex items-center justify-center mx-auto border border-aqua-500/30">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Currently Logged In As</p>
                <h3 className="text-base font-bold text-white mt-0.5">{user.name}</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{user.phone || user.email}</p>
                <span className="inline-block mt-2 text-[10px] px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyanGlow border border-cyan-500/30 font-bold uppercase tracking-wider">
                  {user.role} ACCOUNT
                </span>
              </div>

              <div className="space-y-2 pt-3 border-t border-ocean-800/80">
                <Link
                  to={role === 'ADMIN' ? '/admin/dashboard' : role === 'SELLER' ? '/seller/dashboard' : '/account'}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs shadow-glow-cyan transition-all"
                >
                  <span>Go to {role === 'ADMIN' ? 'Admin Command Center' : role === 'SELLER' ? 'Seller Dashboard' : 'My Account'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/"
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-slate-200 text-xs font-semibold border border-ocean-700 transition-colors"
                >
                  Return to Storefront
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    showToast({ type: 'info', title: 'Signed Out', message: 'You have been signed out.' });
                  }}
                  className="w-full inline-flex items-center justify-center py-2 px-4 rounded-xl text-rose-400 hover:bg-rose-950/40 text-xs font-semibold transition-colors"
                >
                  Log Out / Switch Account
                </button>
              </div>
            </div>
          ) : (
            <>
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Login Form: Mobile/Email + Password */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Registered Mobile Number or Email
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. 7795271948 or name@email.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm text-white placeholder:text-slate-500"
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Password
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
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 rounded-xl glass-input text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Dev Mode Credentials Pill */}
                {isDev && (
                  <div className="p-3 rounded-xl bg-ocean-950/90 border border-ocean-700/80 text-[11px] text-slate-400 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-cyanGlow font-semibold">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Quick Test Demo Logins:</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier('7795271948');
                          setPassword('AaAaBbBb22##');
                        }}
                        className="py-1 px-1.5 rounded-lg bg-ocean-850 hover:bg-ocean-800 text-[10px] text-cyanGlow border border-cyan-500/30 text-center truncate"
                      >
                        Admin (Dakshith)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier('9845112233');
                          setPassword('User@Kudla2025!');
                        }}
                        className="py-1 px-1.5 rounded-lg bg-ocean-850 hover:bg-ocean-800 text-[10px] text-emerald-400 border border-emerald-500/30 text-center truncate"
                      >
                        Seller (Prashanth)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier('9845998877');
                          setPassword('User@Kudla2025!');
                        }}
                        className="py-1 px-1.5 rounded-lg bg-ocean-850 hover:bg-ocean-800 text-[10px] text-sky-400 border border-sky-500/30 text-center truncate"
                      >
                        Buyer (Akash)
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !identifier || !password}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Log In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Bottom Switch to Sign Up */}
              <div className="pt-4 border-t border-ocean-800/80 text-center space-y-3">
                <p className="text-xs text-slate-400">
                  Don't have an account yet?{' '}
                  <Link to="/signup" className="text-cyanGlow font-semibold hover:underline">
                    Register Here (with Mobile OTP)
                  </Link>
                </p>

                <div className="pt-2 flex items-center justify-center gap-4 text-xs text-slate-400">
                  <Link
                    to="/auth/forgot-password"
                    className="hover:text-cyanGlow transition-colors"
                  >
                    Reset Password via OTP
                  </Link>
                  <span>•</span>
                  <Link
                    to="/admin/login"
                    className="inline-flex items-center gap-1 hover:text-slate-200 transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5 text-slate-400" />
                    <span>Admin Portal</span>
                  </Link>
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </>
  );
};
