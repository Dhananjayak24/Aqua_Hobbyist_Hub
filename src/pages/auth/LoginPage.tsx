import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { Fish, KeyRound, ArrowRight, Shield, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { loginWithPhone, isAuthenticated, role } = useAuth();
  const { showToast, showOtpDevToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If already authenticated, redirect
  React.useEffect(() => {
    if (isAuthenticated && role) {
      if (role === 'ADMIN') navigate('/admin');
      else if (role === 'SELLER') navigate('/seller/dashboard');
      else navigate('/account');
    }
  }, [isAuthenticated, role, navigate]);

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

          <div className="pt-2">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-300 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              <span>Admin Portal Access</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
