'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { X, Bell, Check, Trash2, AlertTriangle, Clock } from 'lucide-react';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const { notifications, markNotificationRead, markAllNotificationsRead, clearNotifications } = useApp();

  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      {/* Click outside to close */}
      <div className="flex-1" onClick={onClose}></div>
      
      {/* Drawer Body */}
      <div className="w-full max-w-md h-full glass-panel border-l border-zinc-800 flex flex-col shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell className="w-5 h-5 text-indigo-400 glow-indigo" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
              )}
            </div>
            <h2 className="text-lg font-semibold tracking-wide">Notifications</h2>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-zinc-800 text-zinc-400">
              {notifications.length} total
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Panel */}
        {notifications.length > 0 && (
          <div className="px-5 py-3 border-b border-zinc-800/60 bg-zinc-950/30 flex items-center justify-between text-xs">
            <button 
              onClick={() => markAllNotificationsRead()}
              className="text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Mark all read
            </button>
            <button 
              onClick={() => clearNotifications()}
              className="text-zinc-500 hover:text-rose-400 font-medium flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear all
            </button>
          </div>
        )}

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {notifications.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 rounded-full bg-zinc-900/80 flex items-center justify-center mb-4 border border-zinc-800">
                <Bell className="w-8 h-8 text-zinc-600" />
              </div>
              <h3 className="text-zinc-300 font-medium mb-1">Your pantry is fully tracked!</h3>
              <p className="text-zinc-500 text-sm max-w-xs">
                No active expiration warnings. We'll alert you when food items are close to expiring.
              </p>
            </div>
          ) : (
            notifications.map((alert) => {
              const isExpired = alert.type === 'expired';
              return (
                <div 
                  key={alert.id}
                  className={`p-4 rounded-xl border transition-all duration-300 relative group overflow-hidden ${
                    alert.read 
                      ? 'bg-zinc-900/20 border-zinc-900/60 text-zinc-400' 
                      : isExpired
                        ? 'bg-rose-500/5 border-rose-500/20 text-zinc-100 hover:border-rose-500/30'
                        : 'bg-amber-500/5 border-amber-500/20 text-zinc-100 hover:border-amber-500/30'
                  }`}
                >
                  {/* Unread Glow Ribbon */}
                  {!alert.read && (
                    <div className={`absolute top-0 left-0 bottom-0 w-1 ${
                      isExpired ? 'bg-rose-500' : 'bg-amber-500'
                    }`} />
                  )}

                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      {isExpired ? (
                        <AlertTriangle className={`w-5 h-5 text-rose-500 ${!alert.read && 'glow-red'}`} />
                      ) : (
                        <Clock className={`w-5 h-5 text-amber-500 ${!alert.read && 'glow-yellow'}`} />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm leading-relaxed pr-6">{alert.message}</p>
                      <span className="text-[10px] text-zinc-500 block">
                        {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(alert.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Mark single notification as read */}
                  {!alert.read && (
                    <button
                      onClick={() => markNotificationRead(alert.id)}
                      className="absolute top-4 right-4 p-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-indigo-400 hover:border-indigo-500/30 transition-all opacity-0 group-hover:opacity-100"
                      title="Mark as read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
