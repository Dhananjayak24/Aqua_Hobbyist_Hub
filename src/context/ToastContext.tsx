import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info, KeyRound } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'otp';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  code?: string; // for OTP simulation
  duration?: number;
}

interface ToastContextType {
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  showOtpDevToast: (phone: string, code: string, onAutoFill?: (code: string) => void) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<(ToastMessage & { onAutoFill?: (c: string) => void })[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, title, message, code, duration = 4500 }: Omit<ToastMessage, 'id'>) => {
      const id = 't_' + Math.random().toString(36).substring(2, 9);
      const newToast = { id, type, title, message, code, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const showOtpDevToast = useCallback(
    (phone: string, code: string, onAutoFill?: (code: string) => void) => {
      const id = 'otp_' + Date.now();
      const newToast = {
        id,
        type: 'otp' as ToastType,
        title: 'SMS OTP Simulation',
        message: `Verification code for +91 ${phone.slice(-10)}`,
        code,
        duration: 15000,
        onAutoFill,
      };
      setToasts((prev) => [...prev, newToast]);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast, showOtpDevToast, removeToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-[9999] flex flex-col gap-2.5 max-w-md max-w-[calc(100vw-24px)] box-border pointer-events-none">
        {toasts.map((toast) => {
          const isOtp = toast.type === 'otp';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-xl p-4 shadow-2xl backdrop-blur-xl border transition-all duration-300 transform translate-y-0 animate-in fade-in slide-in-from-bottom-5 ${
                isOtp
                  ? 'bg-ocean-900/95 border-cyanGlow text-slate-100 shadow-glow-cyan'
                  : toast.type === 'success'
                  ? 'bg-ocean-900/95 border-emerald-500/50 text-emerald-100 shadow-glow-emerald'
                  : toast.type === 'error'
                  ? 'bg-ocean-900/95 border-rose-500/50 text-rose-100 shadow-rose-950/50'
                  : toast.type === 'warning'
                  ? 'bg-ocean-900/95 border-amber-500/50 text-amber-100 shadow-amber-950/50'
                  : 'bg-ocean-900/95 border-aqua-400/50 text-slate-100 shadow-glow-aqua'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex-shrink-0">
                  {isOtp ? (
                    <KeyRound className="w-5 h-5 text-cyanGlow animate-bounce" />
                  ) : toast.type === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                  ) : toast.type === 'error' ? (
                    <AlertCircle className="w-5 h-5 text-rose-400" />
                  ) : toast.type === 'warning' ? (
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                  ) : (
                    <Info className="w-5 h-5 text-aqua-400" />
                  )}
                </div>

                <div className="flex-1 text-sm">
                  <h4 className="font-semibold text-white tracking-wide">{toast.title}</h4>
                  {toast.message && <p className="text-slate-300 mt-0.5 text-xs">{toast.message}</p>}

                  {/* OTP Badge & Auto-fill Action */}
                  {isOtp && toast.code && (
                    <div className="mt-2.5 flex items-center gap-2 bg-ocean-950/80 p-2 rounded-lg border border-aqua-500/30">
                      <span className="text-xs text-slate-400">Dev Code:</span>
                      <span className="font-mono font-bold tracking-widest text-base text-cyanGlow">
                        {toast.code}
                      </span>
                      {toast.onAutoFill && (
                        <button
                          type="button"
                          onClick={() => {
                            toast.onAutoFill?.(toast.code!);
                            removeToast(toast.id);
                          }}
                          className="ml-auto text-xs font-semibold px-2.5 py-1 rounded bg-aqua-500 hover:bg-aqua-400 text-ocean-950 transition-colors"
                        >
                          Auto-fill Code
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
