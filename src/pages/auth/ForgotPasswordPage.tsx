import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { dbService } from '../../services/dbService';
import { useToast } from '../../context/ToastContext';
import { SEO } from '../../components/common/SEO';
import {
  KeyRound,
  ShieldCheck,
  Mail,
  Phone,
  Lock,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowLeft,
} from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDev = Boolean((import.meta as any).env?.DEV);

  // Steps: 1 = Request OTP, 2 = Verify OTP, 3 = New Password, 4 = Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [identifier, setIdentifier] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devOtpCode, setDevOtpCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Cooldown countdown timer
  useEffect(() => {
    let timer: any;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Step 1: Send OTP to registered phone
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Please enter your registered email address or mobile number.');
      return;
    }

    setIsLoading(true);
    const res = await authService.requestPasswordResetOtp(identifier.trim());
    setIsLoading(false);

    if (res.success) {
      setMaskedPhone(res.maskedPhone || '');
      setStep(2);
      setResendCooldown(60);

      // In dev mode, check sessionStorage for quick test code
      if (isDev) {
        try {
          const raw = sessionStorage.getItem('ahh_otp_state');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.code) setDevOtpCode(parsed.code);
          }
        } catch {
          // ignore
        }
      }

      showToast({
        type: 'info',
        title: 'OTP Verification Code Sent',
        message: res.message,
      });
    } else {
      setErrorMsg(res.message || 'Failed to send OTP.');
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setIsLoading(true);
    setErrorMsg('');

    const res = await authService.requestPasswordResetOtp(identifier.trim());
    setIsLoading(false);

    if (res.success) {
      setResendCooldown(60);
      if (isDev) {
        try {
          const raw = sessionStorage.getItem('ahh_otp_state');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.code) setDevOtpCode(parsed.code);
          }
        } catch {
          // ignore
        }
      }
      showToast({
        type: 'success',
        title: 'New Code Dispatched',
        message: 'A fresh 6-digit verification code has been sent.',
      });
    } else {
      setErrorMsg(res.message);
    }
  };

  // Step 2: Validate OTP before showing password input
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (otpCode.length !== 6) {
      setErrorMsg('Please enter the full 6-digit OTP code.');
      return;
    }

    setIsLoading(true);
    // Preliminary check
    const cleanDigits = identifier.replace(/\D/g, '').slice(-10);
    const user =
      dbService.getUserByEmail(identifier.trim().toLowerCase()) ||
      (cleanDigits.length === 10 ? dbService.getUserByPhone(cleanDigits) : null);

    const phoneToCheck = user?.phone || cleanDigits;
    const verifyRes = await authService.verifyOtp(phoneToCheck, otpCode);
    setIsLoading(false);

    if (verifyRes.success) {
      setStep(3);
      showToast({
        type: 'success',
        title: 'Identity Authenticated',
        message: 'Phone OTP verified successfully. You may now set your new password.',
      });
    } else {
      setErrorMsg(verifyRes.message || 'Invalid or expired OTP code.');
    }
  };

  // Step 3: Submit New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    setIsLoading(true);
    const res = await authService.resetPasswordWithOtp(identifier.trim(), otpCode, newPassword);
    setIsLoading(false);

    if (res.success) {
      setStep(4);
      showToast({
        type: 'success',
        title: 'Password Updated',
        message: 'Your password has been securely updated.',
      });
    } else {
      setErrorMsg(res.message || 'Failed to update password.');
    }
  };

  // Password strength calculation
  const calculateStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = calculateStrength(newPassword);

  return (
    <>
      <SEO
        title="Reset Password | Aqua Hobbyists Kudla"
        description="Secure OTP-authenticated password reset for Aqua Hobbyists Kudla admin and user accounts."
      />

      <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border-cyanGlow/30 shadow-2xl shadow-cyan-950/80 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyanGlow to-aqua-700 p-0.5 mx-auto flex items-center justify-center shadow-glow-cyan">
              <div className="w-full h-full bg-ocean-950 rounded-[14px] flex items-center justify-center">
                {step === 4 ? (
                  <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                ) : (
                  <KeyRound className="w-7 h-7 text-cyanGlow" />
                )}
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white font-heading">
              {step === 4 ? 'Password Reset Complete' : 'Reset Your Password'}
            </h2>
            <p className="text-xs text-slate-400">
              {step === 1 && 'Enter your registered email or mobile number to receive a secure OTP code'}
              {step === 2 && `Enter the 6-digit SMS verification code sent to ${maskedPhone}`}
              {step === 3 && 'Choose a strong new password for your account'}
              {step === 4 && 'Your credentials have been securely updated. You can now log in.'}
            </p>
          </div>

          {/* Stepper Progress Bar */}
          {step < 4 && (
            <div className="flex items-center justify-between gap-2 px-4 py-2 bg-ocean-950/70 rounded-2xl border border-ocean-800">
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step >= 1 ? 'bg-cyanGlow text-ocean-950' : 'bg-ocean-800 text-slate-400'
                }`}>1</span>
                <span className="text-[11px] font-medium text-slate-300">Identity</span>
              </div>
              <div className="w-6 h-0.5 bg-ocean-700" />
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step >= 2 ? 'bg-cyanGlow text-ocean-950' : 'bg-ocean-800 text-slate-400'
                }`}>2</span>
                <span className="text-[11px] font-medium text-slate-300">Verify OTP</span>
              </div>
              <div className="w-6 h-0.5 bg-ocean-700" />
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step >= 3 ? 'bg-cyanGlow text-ocean-950' : 'bg-ocean-800 text-slate-400'
                }`}>3</span>
                <span className="text-[11px] font-medium text-slate-300">Password</span>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Enter Email or Mobile */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Registered Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="dkulal26@gmail.com or 7795271948"
                    className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm text-white placeholder:text-slate-500"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-aqua-400" />
                  A 6-digit OTP will be dispatched to verify your ownership.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Dispatching Code...</span>
                  </>
                ) : (
                  <>
                    <span>Send Verification Code (OTP)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: Enter OTP Code */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    6-Digit Verification Code (OTP)
                  </label>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-[11px] text-aqua-400 hover:underline flex items-center gap-1"
                  >
                    Change Number
                  </button>
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
                  <input
                    type="text"
                    maxLength={6}
                    required
                    autoFocus
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-lg tracking-widest font-mono text-center text-white"
                  />
                </div>
              </div>

              {/* Dev mode quick filler */}
              {isDev && devOtpCode && (
                <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-[11px] text-slate-300 flex items-center justify-between">
                  <span>Development OTP: <strong className="font-mono text-cyanGlow">{devOtpCode}</strong></span>
                  <button
                    type="button"
                    onClick={() => setOtpCode(devOtpCode)}
                    className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyanGlow/20 text-cyanGlow border border-cyanGlow/40 hover:bg-cyanGlow/30"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Didn't receive code?</span>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || isLoading}
                  onClick={handleResendOtp}
                  className="font-semibold text-aqua-400 hover:text-cyanGlow disabled:opacity-50 disabled:hover:text-slate-400"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length !== 6}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <span>Verify Code & Proceed</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 3: Enter New Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min. 8 characters)"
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

                {/* Password Strength Indicator */}
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="grid grid-cols-5 gap-1 h-1.5">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <div
                          key={lvl}
                          className={`rounded-full transition-all ${
                            strength >= lvl
                              ? strength <= 2
                                ? 'bg-rose-500'
                                : strength <= 3
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                              : 'bg-ocean-800'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400 text-right">
                      {strength <= 2 && 'Weak'}
                      {strength === 3 && 'Moderate'}
                      {strength === 4 && 'Strong'}
                      {strength === 5 && 'Very Strong'}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanGlow" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type new password"
                    className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !newPassword || newPassword !== confirmPassword}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Update Password</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 4: Success & Login Redirect */}
          {step === 4 && (
            <div className="text-center space-y-4 py-4 animate-in zoom-in-95">
              <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs leading-relaxed">
                Your password has been changed successfully. You can now use your new password to access the portal.
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/admin/login')}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-sm shadow-glow-cyan"
                >
                  Go to Admin Login →
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="w-full py-2.5 px-4 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-300 text-xs font-semibold border border-ocean-700"
                >
                  Go to Buyer / Seller Login
                </button>
              </div>
            </div>
          )}

          {/* Bottom Navigation Links */}
          <div className="pt-4 border-t border-ocean-800/80 flex items-center justify-between text-xs text-slate-400">
            <Link
              to="/admin/login"
              className="hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Admin Login</span>
            </Link>
            <Link
              to="/login"
              className="text-aqua-400 hover:text-cyanGlow transition-colors"
            >
              Buyer / Seller Login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
