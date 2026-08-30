import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, CheckCheck, ExternalLink, ShieldAlert, CheckCircle, Clock } from 'lucide-react';

export const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-cyanGlow hover:bg-ocean-800/80 transition-all border border-ocean-700/60"
        title="Notifications"
      >
        <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-4.5 sm:h-4.5 bg-cyanGlow text-ocean-950 rounded-full text-[9px] sm:text-[10px] font-bold flex items-center justify-center font-mono shadow-glow-cyan animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl glass-panel-glow border-aqua-500/40 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 overflow-hidden">
          <div className="p-3.5 border-b border-ocean-800 flex items-center justify-between bg-ocean-900/60">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="text-[10px] bg-aqua-500/20 text-cyanGlow px-2 py-0.5 rounded-full font-bold border border-aqua-500/30">
                  {unreadCount} New
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-[11px] text-slate-400 hover:text-cyanGlow flex items-center gap-1 font-semibold"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-ocean-800/60">
            {notifications.length > 0 ? (
              notifications.slice(0, 10).map((n) => (
                <div
                  key={n.id}
                  onClick={() => markAsRead(n.id)}
                  className={`p-3.5 transition-colors text-xs flex gap-3 ${
                    !n.read
                      ? 'bg-aqua-950/40 hover:bg-aqua-950/60 border-l-2 border-cyanGlow'
                      : 'hover:bg-ocean-900/50'
                  }`}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {n.type.includes('REJECTED') || n.type.includes('SUSPENDED') ? (
                      <div className="w-6 h-6 rounded-lg bg-rose-950 text-rose-400 flex items-center justify-center border border-rose-500/30">
                        <ShieldAlert className="w-3.5 h-3.5" />
                      </div>
                    ) : n.type.includes('APPROVED') ? (
                      <div className="w-6 h-6 rounded-lg bg-emerald-950 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                        <CheckCircle className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-lg bg-aqua-950 text-cyanGlow flex items-center justify-center border border-aqua-500/30">
                        <Bell className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-1">
                      <p className="font-bold text-white text-xs leading-snug">{n.title}</p>
                      <span className="text-[10px] text-slate-400 flex items-center gap-0.5 flex-shrink-0 font-mono">
                        <Clock className="w-2.5 h-2.5" />
                        {formatTime(n.created_at)}
                      </span>
                    </div>

                    <p className="text-slate-300 text-[11px] leading-relaxed">{n.message}</p>

                    {n.action_url && (
                      <Link
                        to={n.action_url}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-cyanGlow hover:text-white pt-1"
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center space-y-2">
                <Bell className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-400">All caught up! 🐟</p>
                <p className="text-[10px] text-slate-400">No new notifications right now</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
