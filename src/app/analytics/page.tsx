'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Sparkles, 
  DollarSign, 
  Award,
  AlertCircle
} from 'lucide-react';

export default function Analytics() {
  const { items, loading } = useApp();

  // Filter history logs
  const consumedItems = items.filter(item => item.status === 'consumed');
  const wastedItems = items.filter(item => item.status === 'wasted');
  
  // Active states
  const activeItems = items.filter(item => ['fresh', 'expiring_soon', 'expired'].includes(item.status));

  // Calculations
  const totalProcessed = consumedItems.length + wastedItems.length;
  
  const savedPercent = totalProcessed > 0 
    ? Math.round((consumedItems.length / totalProcessed) * 100) 
    : 100;

  const wastedPercent = totalProcessed > 0
    ? Math.round((wastedItems.length / totalProcessed) * 100)
    : 0;

  const totalMoneySaved = consumedItems.reduce((acc, curr) => acc + curr.estimatedCost, 0);
  const totalMoneyLost = wastedItems.reduce((acc, curr) => acc + curr.estimatedCost, 0);
  const netFinancialImpact = totalMoneySaved - totalMoneyLost;

  // Category Breakdown for Wasted items
  const categories = ['Dairy', 'Produce', 'Meat', 'Pantry', 'Bakery', 'Beverages', 'Other'];
  
  const categoryWastedCounts = categories.reduce((acc, cat) => {
    acc[cat] = wastedItems.filter(item => item.category === cat).length;
    return acc;
  }, {} as Record<string, number>);

  const maxWastedCount = Math.max(...Object.values(categoryWastedCounts), 1);

  // SVG Circular progress details
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (savedPercent / 100) * circumference;

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400 glow-indigo" /> Background Analytics Engine
        </h2>
        <p className="text-xs text-zinc-500">
          Analyze food savings trends, inspect financial impacts, and isolate high-risk grocery waste categories.
        </p>
      </div>

      {/* Financial Overview Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Metric 1: Savings */}
        <div className="glass-panel p-6 rounded-2xl border-zinc-800/80 flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6 text-emerald-400 glow-green" />
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-zinc-500 font-medium block">Total Money Saved</span>
            <span className="text-2xl font-extrabold text-emerald-400 tracking-tight">${totalMoneySaved.toFixed(2)}</span>
            <span className="text-[10px] text-zinc-500 block">From {consumedItems.length} items eaten</span>
          </div>
        </div>

        {/* Metric 2: Waste Cost */}
        <div className="glass-panel p-6 rounded-2xl border-zinc-800/80 flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center flex-shrink-0">
            <TrendingDown className="w-6 h-6 text-rose-400 glow-red" />
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-zinc-500 font-medium block">Total Money Wasted</span>
            <span className="text-2xl font-extrabold text-rose-400 tracking-tight">${totalMoneyLost.toFixed(2)}</span>
            <span className="text-[10px] text-zinc-500 block">From {wastedItems.length} items thrown away</span>
          </div>
        </div>

        {/* Metric 3: Net Impact */}
        <div className="glass-panel p-6 rounded-2xl border-zinc-800/80 flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-6 h-6 text-indigo-400 glow-indigo" />
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-zinc-500 font-medium block">Net Household Impact</span>
            <span className={`text-2xl font-extrabold tracking-tight ${
              netFinancialImpact >= 0 ? 'text-indigo-400' : 'text-rose-400'
            }`}>
              {netFinancialImpact >= 0 ? '+' : ''}${netFinancialImpact.toFixed(2)}
            </span>
            <span className="text-[10px] text-zinc-500 block">Efficiency financial balance</span>
          </div>
        </div>
      </section>

      {/* Charts Panels: Donut + Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Card: Saved vs. Wasted Donut */}
        <div className="glass-panel p-6 md:p-8 rounded-3xl border-zinc-800/80 space-y-6">
          <h3 className="text-base font-bold text-zinc-200 tracking-tight flex items-center gap-2">
            <Activity className="w-4.5 h-4.5 text-indigo-400" /> Food Saved vs. Wasted Ratio
          </h3>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-4">
            {/* Custom SVG Donut Chart */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                {/* Background Ring */}
                <circle 
                  cx="70" 
                  cy="70" 
                  r={radius} 
                  className="stroke-zinc-800 fill-none" 
                  strokeWidth="10" 
                />
                {/* Foreground Saved Ring */}
                <circle 
                  cx="70" 
                  cy="70" 
                  r={radius} 
                  className="stroke-emerald-500 fill-none transition-all duration-1000 ease-out" 
                  strokeWidth="10" 
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              {/* Inner Text overlay */}
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold text-zinc-100">{savedPercent}%</span>
                <span className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase">Saved</span>
              </div>
            </div>

            {/* Chart Legend info */}
            <div className="space-y-4 flex-1 text-xs">
              <div className="p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 flex items-center gap-1.5 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Eaten & Saved
                  </span>
                  <span className="font-bold text-zinc-200">{consumedItems.length} items</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 flex items-center gap-1.5 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block animate-pulse-slow" /> Wasted
                  </span>
                  <span className="font-bold text-zinc-200">{wastedItems.length} items</span>
                </div>
              </div>

              {savedPercent >= 80 ? (
                <div className="flex items-start gap-1.5 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-400">
                  <Award className="w-4 h-4 text-emerald-400 flex-shrink-0 glow-green" />
                  <span>Excellent pantry efficiency score! You are preventing major carbon footprints. Keep it up!</span>
                </div>
              ) : (
                <div className="flex items-start gap-1.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-400">
                  <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 glow-yellow" />
                  <span>Your pantry waste ratio is high. Try using the Smart Recipes page to cook items before they expire!</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Card: Category Wasted Breakdown */}
        <div className="glass-panel p-6 md:p-8 rounded-3xl border-zinc-800/80 space-y-6">
          <h3 className="text-base font-bold text-zinc-200 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-4.5 h-4.5 text-indigo-400" /> Pantry Leak: Waste by Category
          </h3>

          <div className="space-y-4.5">
            {wastedItems.length === 0 ? (
              <div className="h-48 bg-zinc-950/20 border border-zinc-900 rounded-2xl flex flex-col items-center justify-center text-center p-6 space-y-2">
                <span className="text-2xl">🎉</span>
                <h4 className="text-xs font-semibold text-zinc-300">Perfect waste record!</h4>
                <p className="text-zinc-500 text-[10px] max-w-xs">
                  No food wasted in any category yet. Eaten items do not register in this leak audit.
                </p>
              </div>
            ) : (
              categories.map((cat) => {
                const count = categoryWastedCounts[cat] || 0;
                const percentage = Math.round((count / maxWastedCount) * 100);
                
                // Color mapping
                const barColor = cat === 'Meat' ? 'from-red-600 to-red-500' :
                                 cat === 'Produce' ? 'from-emerald-600 to-emerald-500' :
                                 cat === 'Dairy' ? 'from-blue-600 to-blue-500' : 'from-indigo-600 to-indigo-500';

                return (
                  <div key={cat} className="space-y-1.5 text-xs">
                    <div className="flex justify-between items-center text-zinc-400">
                      <span className="font-medium">{cat}</span>
                      <span className="font-semibold text-zinc-300">{count} wasted</span>
                    </div>
                    
                    <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                      {count > 0 ? (
                        <div 
                          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-1000`} 
                          style={{ width: `${percentage}%` }}
                        />
                      ) : (
                        <div className="h-full w-0 bg-transparent" />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Pantry Advice and Statistics Summary card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/20 to-purple-950/10 border border-indigo-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400 glow-indigo" />
            <h4 className="font-bold text-zinc-200 text-sm">Background Energy Scanner</h4>
          </div>
          <p className="text-zinc-500 text-xs max-w-xl">
            Currently tracking <strong>{activeItems.length} active items</strong> waiting on shelves. Our engine scans every hour to refresh alert countdowns, helping you maximize savings.
          </p>
        </div>
        <div className="px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/40 text-center flex-shrink-0">
          <span className="text-[10px] text-zinc-500 font-semibold tracking-wider uppercase block">Efficiency Ratio</span>
          <span className="text-lg font-extrabold text-indigo-400">{savedPercent}% Eaten</span>
        </div>
      </div>

    </div>
  );
}
