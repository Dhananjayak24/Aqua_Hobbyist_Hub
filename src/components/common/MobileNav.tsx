import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Home, Search, ShoppingCart, User as UserIcon, Store, Shield } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { isAuthenticated, role } = useAuth();
  const { cartCount } = useCart();

  return (
    <nav
      aria-label="Mobile navigation bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-ocean-700/80 px-1 py-1.5 backdrop-blur-2xl w-full max-w-full box-border overflow-hidden"
    >
      <div className="grid grid-cols-5 items-center justify-around text-center w-full min-w-0">
        
        {/* Home */}
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
            }`
          }
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </NavLink>

        {/* Search */}
        <NavLink
          to="/search"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
            }`
          }
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span>Search</span>
        </NavLink>

        {/* Cart in center with badge */}
        <NavLink
          to="/account/cart"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 text-[10px] font-medium transition-colors relative ${
              isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
            }`
          }
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5 mb-0.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-aqua-500 text-ocean-950 rounded-full text-[9px] font-bold flex items-center justify-center font-mono shadow-sm">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </NavLink>

        {/* Sellers */}
        <NavLink
          to="/sellers"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
              isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
            }`
          }
        >
          <Store className="w-5 h-5 mb-0.5" />
          <span>Sellers</span>
        </NavLink>

        {/* Account / Portal */}
        {isAuthenticated ? (
          role === 'ADMIN' ? (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Shield className="w-5 h-5 mb-0.5 text-cyanGlow" />
              <span>Admin</span>
            </NavLink>
          ) : role === 'SELLER' ? (
            <NavLink
              to="/seller/dashboard"
              className={({ isActive }) =>
                `flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Store className="w-5 h-5 mb-0.5 text-emerald-400" />
              <span>Portal</span>
            </NavLink>
          ) : (
            <NavLink
              to="/account"
              className={({ isActive }) =>
                `flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <UserIcon className="w-5 h-5 mb-0.5" />
              <span>Account</span>
            </NavLink>
          )
        ) : (
          <NavLink
            to="/login"
            className={({ isActive }) =>
              `flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
                isActive ? 'text-cyanGlow font-bold' : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            <UserIcon className="w-5 h-5 mb-0.5" />
            <span>Login</span>
          </NavLink>
        )}
      </div>
    </nav>
  );
};
