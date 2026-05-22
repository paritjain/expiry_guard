'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import FoodCard from '@/components/FoodCard';
import Link from 'next/link';
import { 
  Sparkles, 
  TrendingUp, 
  AlertCircle, 
  Clock, 
  DollarSign, 
  UtensilsCrossed, 
  Plus, 
  Flame,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

export default function Dashboard() {
  const { items, notifications, loading } = useApp();
  const [filter, setFilter] = useState<'all' | 'expired' | 'expiring' | 'fresh'>('all');

  const getDaysRemaining = (expiryDateStr: string): number => {
    const expiry = new Date(expiryDateStr);
    const today = new Date();
    expiry.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Filter calculations
  const activeItems = items.filter(item => ['fresh', 'expiring_soon', 'expired'].includes(item.status));
  const expiredItems = activeItems.filter(item => getDaysRemaining(item.expiryDate) <= 0);
  const expiringSoonItems = activeItems.filter(item => {
    const days = getDaysRemaining(item.expiryDate);
    return days > 0 && days <= 3;
  });
  const freshItems = activeItems.filter(item => getDaysRemaining(item.expiryDate) > 3);
  
  // Analytics count
  const consumedItems = items.filter(item => item.status === 'consumed');
  const wastedItems = items.filter(item => item.status === 'wasted');
  const totalMoneySaved = consumedItems.reduce((acc, curr) => acc + curr.estimatedCost, 0);

  // Filters mapping
  const getFilteredItems = () => {
    switch (filter) {
      case 'expired': return expiredItems;
      case 'expiring': return expiringSoonItems;
      case 'fresh': return freshItems;
      default: return activeItems;
    }
  };

  const filteredItems = getFilteredItems();

  // Find recent notifications (top 2) for warnings bar
  const recentWarnings = notifications.filter(n => !n.read).slice(0, 2);

  // Get active ingredients for quick recipe count
  const expiringIngredientNames = expiringSoonItems.map(i => i.name.toLowerCase());

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 border-zinc-800">
        {/* Glow effect background */}
        <span className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-emerald-400 tracking-wider uppercase">Pantry Shield Active</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-100">
            Minimizing Food Waste, <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">One Plate at a Time.</span>
          </h2>
          <p className="text-sm text-zinc-400 max-w-xl">
            Keep your food fresh! We calculate grocery lifetimes, warn you before expiration, and suggest delicious recipes to use ingredients up.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/inventory"
            className="px-5 py-3 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-sm font-semibold text-zinc-300 hover:text-zinc-200 transition-all flex items-center gap-1.5"
          >
            Manage Pantry <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Warning Ticker (if warnings present) */}
      {recentWarnings.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 text-rose-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-rose-950/10">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-rose-500/10 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-4 h-4 text-rose-500 glow-red" />
            </div>
            <div className="space-y-0.5">
              <span className="font-semibold block sm:inline">Active Pantry Alert:</span>
              <span className="text-rose-400/90 ml-1">
                {recentWarnings[0].message}
              </span>
            </div>
          </div>
          <div className="text-[10px] text-zinc-500 italic">
            Check notification bell for details
          </div>
        </div>
      )}

      {/* Key Metrics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Metric 1: Total Active */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-800/80 flex flex-col justify-between h-32 relative group overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Active Items</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/10">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl md:text-3xl font-extrabold text-zinc-100 tracking-tight">
              {loading ? <span className="w-10 h-8 bg-zinc-800 animate-pulse rounded inline-block" /> : activeItems.length}
            </h3>
            <span className="text-[10px] text-zinc-500 block">Current tracked ingredients</span>
          </div>
        </div>

        {/* Metric 2: Expiring Soon */}
        <div className={`glass-panel p-5 rounded-2xl border-zinc-800/80 flex flex-col justify-between h-32 relative group overflow-hidden ${
          expiringSoonItems.length > 0 && 'border-amber-500/20'
        }`}>
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Expiring Soon</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
              expiringSoonItems.length > 0 
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                : 'bg-zinc-800/60 border-zinc-800 text-zinc-500'
            }`}>
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${
              expiringSoonItems.length > 0 ? 'text-amber-400' : 'text-zinc-100'
            }`}>
              {loading ? <span className="w-10 h-8 bg-zinc-800 animate-pulse rounded inline-block" /> : expiringSoonItems.length}
            </h3>
            <span className="text-[10px] text-zinc-500 block">Expiring in &lt;= 3 days</span>
          </div>
        </div>

        {/* Metric 3: Expired */}
        <div className={`glass-panel p-5 rounded-2xl border-zinc-800/80 flex flex-col justify-between h-32 relative group overflow-hidden ${
          expiredItems.length > 0 && 'border-rose-500/20'
        }`}>
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Expired</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
              expiredItems.length > 0 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse-slow' 
                : 'bg-zinc-800/60 border-zinc-800 text-zinc-500'
            }`}>
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${
              expiredItems.length > 0 ? 'text-rose-400' : 'text-zinc-100'
            }`}>
              {loading ? <span className="w-10 h-8 bg-zinc-800 animate-pulse rounded inline-block" /> : expiredItems.length}
            </h3>
            <span className="text-[10px] text-zinc-500 block">Requires immediate action</span>
          </div>
        </div>

        {/* Metric 4: Savings */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-800/80 flex flex-col justify-between h-32 relative group overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Money Saved</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/10">
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl md:text-3xl font-extrabold text-emerald-400 tracking-tight">
              ${loading ? <span className="w-10 h-8 bg-zinc-800 animate-pulse rounded inline-block" /> : totalMoneySaved.toFixed(2)}
            </h3>
            <span className="text-[10px] text-zinc-500 block">Est. $3.00 per item eaten</span>
          </div>
        </div>
      </section>

      {/* Main Grid: Urgent Inventory and Quick Recipes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Urgency Inventory (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-lg font-bold tracking-tight text-zinc-100 flex items-center gap-2">
              <Flame className="w-4.5 h-4.5 text-amber-500 animate-pulse" /> Urgent Shelf-Life Ticker
            </h3>

            {/* Quick Filters */}
            <div className="flex items-center gap-1 bg-zinc-950/50 p-1 border border-zinc-800 rounded-xl overflow-x-auto">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === 'all' 
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                All ({activeItems.length})
              </button>
              <button
                onClick={() => setFilter('expired')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === 'expired' 
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Expired ({expiredItems.length})
              </button>
              <button
                onClick={() => setFilter('expiring')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === 'expiring' 
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Soon ({expiringSoonItems.length})
              </button>
              <button
                onClick={() => setFilter('fresh')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === 'fresh' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Fresh ({freshItems.length})
              </button>
            </div>
          </div>

          {/* List display */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(idx => (
                <div key={idx} className="h-44 bg-zinc-900/40 border border-zinc-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="glass-panel p-10 rounded-2xl border-zinc-900/60 text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center mb-3 text-lg border border-zinc-800">
                📦
              </div>
              <h4 className="text-zinc-300 font-medium mb-1">No items found</h4>
              <p className="text-zinc-500 text-xs max-w-sm mb-4">
                {filter === 'all' 
                  ? 'Get started by adding items to your virtual pantry. We will estimate expiration dates for you!'
                  : `You don't have any items in the "${filter}" filter right now.`}
              </p>
              {filter === 'all' && (
                <div className="text-xs text-indigo-400 flex items-center gap-1 font-semibold animate-pulse-slow">
                  💡 Tip: Click "Add Grocery" in the sidebar to start!
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: "Use It Up" Quick suggestions panel (1/3 width) */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold tracking-tight text-zinc-100 flex items-center gap-2">
              <UtensilsCrossed className="w-4.5 h-4.5 text-indigo-400 glow-indigo" /> Use It Up!
            </h3>
            <Link 
              href="/recipes"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-0.5"
            >
              See All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="glass-panel p-5 rounded-2xl border-zinc-800/80 space-y-4">
            <div className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-900 text-xs text-zinc-400">
              {expiringSoonItems.length > 0 ? (
                <span>
                  You have <strong>{expiringSoonItems.length} ingredient{expiringSoonItems.length > 1 ? 's' : ''}</strong> expiring soon! Cook these recipes to save them.
                </span>
              ) : (
                <span>
                  Add items to your pantry and mark them as expiring to see dynamic matching recipes here!
                </span>
              )}
            </div>

            {/* Simulated mini recipe recommendation cards */}
            <div className="space-y-4">
              {expiringSoonItems.length === 0 ? (
                // Onboarding Recipe card
                <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/20 text-xs space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-zinc-200 text-sm">Classic French Toast 🍞</span>
                    <span className="px-2 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-medium">Easy</span>
                  </div>
                  <p className="text-zinc-500 leading-relaxed">
                    Uses staple items like bread, eggs, and milk. A quick and delicious breakfast to prevent bread from molding!
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[9px] text-zinc-500">
                    <span className="bg-zinc-800 px-2 py-0.5 rounded-full">🍞 Bread</span>
                    <span className="bg-zinc-800 px-2 py-0.5 rounded-full">🥚 Eggs</span>
                    <span className="bg-zinc-800 px-2 py-0.5 rounded-full">🥛 Milk</span>
                  </div>
                </div>
              ) : (
                // Dynamic quick matches
                <div className="space-y-3">
                  <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-950/5 text-xs space-y-3 animate-float">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-zinc-100 text-sm flex items-center gap-1">
                        👩‍🍳 Smart Match Recommendation
                      </span>
                    </div>
                    <p className="text-zinc-400 text-xs">
                      We matched your expiring ingredients against our pantry database to recommend cooking paths!
                    </p>
                    <Link
                      href="/recipes"
                      className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-center text-xs font-semibold block transition-colors shadow-lg shadow-indigo-600/15"
                    >
                      Browse Matched Recipes
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
