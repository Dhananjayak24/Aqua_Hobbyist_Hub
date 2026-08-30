import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';
import { Home, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-aqua-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 text-sm font-medium">Verifying authorization...</p>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!isAuthenticated || !user) {
    if (location.pathname.startsWith('/admin')) {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full glass-panel-glow rounded-2xl p-8 text-center border-rose-500/30">
          <div className="w-16 h-16 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-rose-950/50">
            <Lock className="w-8 h-8" />
          </div>

          <span className="text-xs uppercase tracking-widest font-bold text-rose-400 bg-rose-950/60 px-3 py-1 rounded-full border border-rose-500/30">
            403 — Access Denied
          </span>

          <h2 className="text-2xl font-bold text-white mt-4 font-heading">
            Restricted Portal
          </h2>

          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            You are logged in as a <span className="font-semibold text-cyanGlow">{user.role}</span> ({user.name}), but this portal requires <span className="font-semibold text-rose-400">{allowedRoles.join(' or ')}</span> authorization.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-ocean-800 hover:bg-ocean-700 text-slate-200 text-sm font-semibold border border-ocean-600 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            {user.role === 'SELLER' && (
              <Link
                to="/seller/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-aqua-500 hover:bg-aqua-400 text-ocean-950 text-sm font-semibold transition-colors"
              >
                <span>Seller Dashboard</span>
              </Link>
            )}

            {user.role === 'BUYER' && (
              <Link
                to="/account"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-aqua-500 hover:bg-aqua-400 text-ocean-950 text-sm font-semibold transition-colors"
              >
                <span>My Account</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
