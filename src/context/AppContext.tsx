'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { IFoodItem, INotification } from '@/lib/db';

interface AppContextType {
  items: IFoodItem[];
  notifications: INotification[];
  loading: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  fetchItems: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  addItem: (item: { name: string; category?: string; purchaseDate?: string; expiryDate?: string; remainingPercentage?: number; estimatedCost?: number }) => Promise<boolean>;
  updateItemStatus: (id: string, status: 'consumed' | 'wasted' | 'fresh') => Promise<boolean>;
  updateItemPercentage: (id: string, percentage: number) => Promise<boolean>;
  deleteItem: (id: string) => Promise<boolean>;
  markNotificationRead: (id: string) => Promise<boolean>;
  markAllNotificationsRead: () => Promise<boolean>;
  clearNotifications: () => Promise<boolean>;
  runCronCheck: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<IFoodItem[]>([]);
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/inventory?all=true');
      const data = await res.json();
      if (data.success) {
        setItems(data.data);
      }
    } catch (e) {
      console.error('Error fetching inventory:', e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (e) {
      console.error('Error fetching notifications:', e);
    }
  };

  const runCronCheck = async () => {
    try {
      const res = await fetch('/api/cron', { method: 'POST' });
      const data = await res.json();
      if (data.success && (data.updatedCount > 0 || data.newAlertsCount > 0)) {
        await fetchItems();
        await fetchNotifications();
      }
    } catch (e) {
      console.error('Error running cron check:', e);
    }
  };

  // Initial load
  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await fetchItems();
      await fetchNotifications();
      // Run the shelf-life scan instantly on load
      await runCronCheck();
      setLoading(false);
    };
    initData();
  }, []);

  const addItem = async (item: { 
    name: string; 
    category?: string; 
    purchaseDate?: string; 
    expiryDate?: string; 
    remainingPercentage?: number; 
    estimatedCost?: number 
  }) => {
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      const data = await res.json();
      if (data.success) {
        await fetchItems();
        // Trigger cron check to see if new item needs alerts (e.g. if added as expired/expiring)
        await runCronCheck();
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error adding item:', e);
      return false;
    }
  };

  const updateItemStatus = async (id: string, status: 'consumed' | 'wasted' | 'fresh') => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        // Optimistic update
        setItems(prev => prev.map(item => item.id === id ? { ...item, status, remainingPercentage: 0 } : item));
        await fetchItems();
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error updating item status:', e);
      return false;
    }
  };

  const updateItemPercentage = async (id: string, remainingPercentage: number) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remainingPercentage }),
      });
      const data = await res.json();
      if (data.success) {
        setItems(prev => prev.map(item => item.id === id ? { ...item, remainingPercentage } : item));
        await fetchItems();
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error updating percentage:', e);
      return false;
    }
  };

  const deleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setItems(prev => prev.filter(item => item.id !== id));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error deleting item:', e);
      return false;
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error marking notification read:', e);
      return false;
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error marking all notifications read:', e);
      return false;
    }
  };

  const clearNotifications = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setNotifications([]);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error clearing notifications:', e);
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      items,
      notifications,
      loading,
      activeTab,
      setActiveTab,
      fetchItems,
      fetchNotifications,
      addItem,
      updateItemStatus,
      updateItemPercentage,
      deleteItem,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      runCronCheck
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
