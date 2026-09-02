import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { Fish, KeyRound, ArrowRight, Shield, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { user, loginWithPhone, logout, isAuthenticated, role } = useAuth();
  const { showToast, showOtpDevToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If redirected from a protected route guard, honor the redirect destination
  React.useEffect(() => {
    const fromPath = (location.state as any)?.from?.pathname;
    if (isAuthenticated && fromPath) {
      navigate(fromPath, { replace: true });
    }
  }, [isAuthenticated, location.state, navigate]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSendingOtp(true);
    const res = await authService.sendOtp(cleanPhone);
    setIsSendingOtp(false);

    if (res.success) {
      setOtpSent(true);
      showToast({
        type: 'success',
        title: 'OTP Dispatched',
        message: res.message,
      });

      // Show Dev mode helper with auto-fill
      if (res.code) {
        showOtpDevToast(cleanPhone, res.code, (code) => {
          setOtpCode(code);
        });
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleVerifyAndLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!otpCode.trim()) {
      setErrorMsg('Please enter the 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    const otpRes = await authService.verifyOtp(phone, otpCode);

    if (!otpRes.success) {
      setIsVerifying(false);
      setErrorMsg(otpRes.message);
      return;
    }

    // Attempt phone login
    const loginRes = await loginWithPhone(phone);
    setIsVerifying(false);

    if (loginRes.success) {
      showToast({
        type: 'success',
        title: 'Login Successful',
        message: 'Welcome back to Aqua Hobbyists Hub!',
      });
      // Redirect
      const from = (location.state as any)?.from?.pathname || '/';
      navigate(from);
    } else {
      setErrorMsg(loginRes.error || 'Failed to login.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full glass-panel-glow rounded-3xl p-8 border-aqua-500/30 shadow-2xl space-y-6">
        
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
            Log in to manage your fish, orders, or seller dashboard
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

            {/* Form */}
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-slate-400 border-r border-ocean-700 pr-2 text-xs font-semibold">
                  <span>🇮🇳</span>
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 10-digit number"
                  className="w-full pl-20 pr-4 py-3 rounded-xl glass-input text-sm font-medium tracking-wide placeholder:text-slate-500"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                We'll send a 6-digit OTP to verify your account
              </p>
            </div>

            <button
              type="submit"
              disabled={isSendingOtp || phone.length < 10}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSendingOtp ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending Code...</span>
                </>
              ) : (
                <>
                  <span>Send Verification Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndLogin} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Enter 6-Digit OTP
                </label>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-xs text-cyanGlow hover:underline"
                >
                  Change Number (+91 {phone})
                </button>
              </div>

              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 123456"
                  className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-base font-mono tracking-widest font-bold placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-500 text-center"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-between mt-2">
                <span className="text-[11px] text-slate-400">Didn't receive code?</span>
                <button
                  type="button"
                  onClick={() => handleSendOtp()}
                  className="text-xs font-semibold text-aqua-400 hover:text-cyanGlow"
                >
                  Resend OTP
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying || otpCode.length < 4}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify & Log In</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Bottom Switch to Sign Up */}
        <div className="pt-4 border-t border-ocean-800/80 text-center space-y-3">
          <p className="text-xs text-slate-400">
            Don't have an account yet?{' '}
            <Link to="/signup" className="text-cyanGlow font-semibold hover:underline">
              Register Here
            </Link>
          </p>

          <div className="pt-2 flex items-center justify-center gap-4 text-xs text-slate-400">
            <Link
              to="/auth/forgot-password"
              className="hover:text-cyanGlow transition-colors"
            >
              Forgot / Reset Password?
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
  );
};
