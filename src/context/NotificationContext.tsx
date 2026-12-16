import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { NotificationItem } from '../types/notification';
import { dbService } from '../services/dbService';
import { realtimeService } from '../services/realtimeService';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  refreshNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, role } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const userId = user?.id;

  const refreshNotifications = useCallback(() => {
    if (!userId) {
      setNotifications([]);
      return;
    }

    const recipientKey = role === 'ADMIN' ? 'ADMIN' : userId;
    const userNotifs = dbService.getNotifications(recipientKey);
    setNotifications(userNotifs);
  }, [userId, role]);

  useEffect(() => {
    refreshNotifications();

    if (!userId) return;

    const unsubDb = dbService.subscribe(refreshNotifications);

    // Supabase Realtime Subscription for instantaneous notifications
    const unsubscribe = realtimeService.subscribeToNotifications(userId, role, (newNotif) => {
      setNotifications((prev) => {
        if (prev.some((n) => n.id === newNotif.id)) return prev;
        return [newNotif, ...prev];
      });
    });

    // Periodic cloud sync & fallback polling every 30s
    const interval = setInterval(() => {
      dbService.syncWithSupabase().then(refreshNotifications).catch(refreshNotifications);
    }, 30000);

    return () => {
      unsubDb();
      unsubscribe();
      clearInterval(interval);
    };
  }, [userId, role, refreshNotifications]);

  const markAsRead = (id: string) => {
    dbService.markNotificationAsRead(id);
    refreshNotifications();
  };

  const markAllAsRead = () => {
    if (!user) return;
    const recipientKey = role === 'ADMIN' ? 'ADMIN' : user.id;
    dbService.markAllNotificationsAsRead(recipientKey);
    refreshNotifications();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
