'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import FoodCard from '@/components/FoodCard';
import { Search, ClipboardList, History, Info, Sparkles, Filter } from 'lucide-react';

export default function Inventory() {
  const { items, loading } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'active' | 'history'>('active');

  const categories = ['All', 'Dairy', 'Produce', 'Meat', 'Pantry', 'Bakery', 'Beverages', 'Other'];

  // Categorize items
  const activeItems = items.filter(item => ['fresh', 'expiring_soon', 'expired'].includes(item.status));
  const historyItems = items.filter(item => ['consumed', 'wasted'].includes(item.status));

  const filterAndSearch = (list: typeof items) => {
    return list.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  };

  const displayedActive = filterAndSearch(activeItems);
  const displayedHistory = filterAndSearch(historyItems);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-400 glow-indigo" /> Virtual Pantry Browser
          </h2>
          <p className="text-xs text-zinc-500">
            Search, filter, and inspect your groceries or review past history logs.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-zinc-950 p-1 border border-zinc-800 rounded-xl">
          <button
            onClick={() => setViewMode('active')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'active' 
                ? 'bg-zinc-800 text-zinc-100 shadow-sm border border-zinc-700/30' 
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Active Pantry ({activeItems.length})
          </button>
          <button
            onClick={() => setViewMode('history')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'history' 
                ? 'bg-zinc-800 text-zinc-100 shadow-sm border border-zinc-700/30' 
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            History Log ({historyItems.length})
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search groceries by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-all text-sm"
          />
        </div>

        {/* Category dropdown */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-indigo-500 transition-all text-sm appearance-none cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? '📂 All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inventory Grid Section */}
      {viewMode === 'active' ? (
        // Active Items View
        loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 5, 6].map(idx => (
              <div key={idx} className="h-44 bg-zinc-900/40 border border-zinc-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : displayedActive.length === 0 ? (
          <div className="glass-panel p-16 rounded-2xl border-zinc-900/60 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-zinc-900 flex items-center justify-center mb-4 text-xl border border-zinc-800">
              🛒
            </div>
            <h4 className="text-zinc-300 font-semibold mb-1">Your pantry is currently empty!</h4>
            <p className="text-zinc-500 text-xs max-w-sm">
              We did not find any active items matching your filters. Tap "Add Grocery" in the sidebar to fill your shelf.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedActive.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        )
      ) : (
        // History Log View
        loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(idx => (
              <div key={idx} className="h-44 bg-zinc-900/40 border border-zinc-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : displayedHistory.length === 0 ? (
          <div className="glass-panel p-16 rounded-2xl border-zinc-900/60 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-zinc-900 flex items-center justify-center mb-4 text-xl border border-zinc-800">
              📜
            </div>
            <h4 className="text-zinc-300 font-semibold mb-1">No items in history log</h4>
            <p className="text-zinc-500 text-xs max-w-sm">
              Once you consume ("I Ate It") or waste ("Threw Out") groceries, they will appear here as a persistent eco-savings audit record!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-850 flex items-start gap-2 text-xs text-zinc-400">
              <Info className="w-4.5 h-4.5 text-indigo-400 mt-0.5" />
              <div>
                <strong>Pantry Audit History:</strong> This lists your completed items. Keeping track of consumed items helps build your financial savings score. Threw Out items show where pantry waste is leaking.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedHistory.map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}
