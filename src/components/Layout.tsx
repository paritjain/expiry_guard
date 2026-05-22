'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import NotificationPanel from './NotificationPanel';
import AddFoodDrawer from './AddFoodDrawer';
import { 
  LayoutDashboard, 
  ClipboardList, 
  UtensilsCrossed, 
  BarChart3, 
  Bell, 
  Plus, 
  RefreshCw, 
  Sparkles,
  Menu,
  X
} from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { notifications, runCronCheck, loading } = useApp();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'My Pantry', path: '/inventory', icon: ClipboardList },
    { name: 'Smart Recipes', path: '/recipes', icon: UtensilsCrossed },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  const handleScan = async () => {
    setIsScanning(true);
    await runCronCheck();
    // Simulate minor delay for UX satisfaction
    setTimeout(() => {
      setIsScanning(false);
    }, 800);
  };

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-zinc-800/80 sticky top-0 h-screen z-20">
        {/* Brand */}
        <div className="p-6 border-b border-zinc-800/80 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-amber-500 to-rose-500 p-0.5 shadow-lg group-hover:scale-105 transition-all">
              <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse-slow" />
              </div>
            </div>
            <div>
              <span className="font-bold tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                ExpiryGuard
              </span>
              <span className="text-[10px] text-zinc-500 block -mt-0.5">Smart Inventory</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-md shadow-indigo-600/5'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${
                  isActive ? 'text-indigo-400 glow-indigo' : 'text-zinc-500 group-hover:text-zinc-400'
                }`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer Quick Add Button */}
        <div className="p-4 border-t border-zinc-800/80">
          <button
            onClick={() => setIsAddOpen(true)}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5 transition-transform group-hover:rotate-90" />
            Add Grocery
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden bg-black/80 backdrop-blur-sm">
          <div className="w-64 h-full glass-panel border-r border-zinc-800 p-6 flex flex-col justify-between animate-fade-in">
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
                <span className="font-bold tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                  ExpiryGuard
                </span>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-2">
                {navItems.map((item) => {
                  const isActive = pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
            
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsAddOpen(true);
              }}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4.5 h-4.5" />
              Add Grocery
            </button>
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="glass-panel border-b border-zinc-800/80 sticky top-0 z-10 px-6 py-4 flex items-center justify-between shadow-sm">
          {/* Mobile menu trigger */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded-xl bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-zinc-200 md:hidden transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Custom Welcome */}
            <div className="hidden sm:block">
              <h1 className="text-base font-semibold text-zinc-100 flex items-center gap-1.5">
                Pantry Dashboard
                <span className="text-xs font-normal text-zinc-500 border border-zinc-800 px-2 py-0.5 rounded-full bg-zinc-950/40">
                  Alex's Kitchen 🍳
                </span>
              </h1>
            </div>
          </div>

          {/* Action Center */}
          <div className="flex items-center gap-3">
            {/* Expiry Scanner Daemon trigger */}
            <button
              onClick={handleScan}
              disabled={isScanning || loading}
              className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-indigo-400 hover:border-indigo-500/25 transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer group"
              title="Trigger active pantry scan"
            >
              <RefreshCw className={`w-4 h-4 ${isScanning && 'animate-spin text-indigo-400'}`} />
              <span className="hidden lg:inline">
                {isScanning ? 'Scanning Shelf-Life...' : 'Scan Pantry'}
              </span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setIsNotifOpen(true)}
              className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-all relative cursor-pointer"
            >
              <Bell className="w-4 h-4 text-zinc-300" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse-slow">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* Add button for mobile */}
            <button
              onClick={() => setIsAddOpen(true)}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white md:hidden transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Container */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-slide-up">
          {children}
        </main>
      </div>

      {/* Side drawers */}
      <NotificationPanel isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
      <AddFoodDrawer isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} />
    </div>
  );
}
