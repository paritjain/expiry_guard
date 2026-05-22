'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { predictShelfLife } from '@/lib/shelfLife';
import { X, Sparkles, Plus, Calendar, DollarSign, ListCollapse } from 'lucide-react';

interface AddFoodDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddFoodDrawer({ isOpen, onClose }: AddFoodDrawerProps) {
  const { addItem } = useApp();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'Dairy' | 'Produce' | 'Meat' | 'Pantry' | 'Bakery' | 'Beverages' | 'Other'>('Other');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [remainingPercentage, setRemainingPercentage] = useState(100);
  const [estimatedCost, setEstimatedCost] = useState(3);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Predictions state
  const [prediction, setPrediction] = useState<{ category: string; days: number } | null>(null);

  // Set default purchase date to today on load
  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().split('T')[0];
      setPurchaseDate(today);
      setName('');
      setCategory('Other');
      setRemainingPercentage(100);
      setEstimatedCost(3);
      setPrediction(null);
      
      // Default expiry is today + 7 days
      const weekLater = new Date();
      weekLater.setDate(weekLater.getDate() + 7);
      setExpiryDate(weekLater.toISOString().split('T')[0]);
    }
  }, [isOpen]);

  // Handle predictive autofill as user types name
  useEffect(() => {
    if (!name.trim()) {
      setPrediction(null);
      return;
    }

    const predicted = predictShelfLife(name);
    setPrediction(predicted);
  }, [name]);

  // Apply predictive details to form fields
  const applyPrediction = () => {
    if (!prediction) return;
    setCategory(prediction.category as any);
    
    const pDate = purchaseDate ? new Date(purchaseDate) : new Date();
    pDate.setDate(pDate.getDate() + prediction.days);
    setExpiryDate(pDate.toISOString().split('T')[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    const success = await addItem({
      name: name.trim(),
      category,
      purchaseDate,
      expiryDate,
      remainingPercentage,
      estimatedCost
    });

    setIsSubmitting(false);
    if (success) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      {/* Click outside to close */}
      <div className="flex-1" onClick={onClose}></div>
      
      {/* Drawer Body */}
      <div className="w-full max-w-md h-full glass-panel border-l border-zinc-800 flex flex-col shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <Plus className="w-5 h-5 text-indigo-400" />
            </div>
            <h2 className="text-lg font-semibold tracking-wide">Add Grocery Item</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Container */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Name Field with Sparkles Prediction */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">Food Name</label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. Fresh Milk, Avocados, Chicken Breast"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
              />
            </div>

            {/* Smart Autofill Suggestion Alert */}
            {prediction && (
              <button
                type="button"
                onClick={applyPrediction}
                className="w-full mt-2 p-2.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/20 text-xs text-indigo-300 hover:text-indigo-200 transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 glow-indigo" />
                  <span>
                    Smart estimate: <strong>{prediction.category}</strong> (expires in <strong>{prediction.days} days</strong>)
                  </span>
                </div>
                <span className="text-[10px] bg-indigo-500/20 px-2 py-0.5 rounded-full group-hover:bg-indigo-500/30 transition-colors">
                  Apply Suggestion
                </span>
              </button>
            )}
          </div>

          {/* Category Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">Category</label>
            <div className="relative">
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm appearance-none"
              >
                <option value="Dairy">🥛 Dairy</option>
                <option value="Produce">🥦 Produce</option>
                <option value="Meat">🥩 Meat</option>
                <option value="Pantry">🥫 Pantry</option>
                <option value="Bakery">🍞 Bakery</option>
                <option value="Beverages">🥤 Beverages</option>
                <option value="Other">📦 Other</option>
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-zinc-400">
                <ListCollapse className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Dates Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Purchase Date */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Purchase Date
              </label>
              <input
                type="date"
                required
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-indigo-500 transition-all text-sm"
              />
            </div>

            {/* Expiry Date */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-rose-400" /> Expiry Date
              </label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-indigo-500 transition-all text-sm"
              />
            </div>
          </div>

          {/* Financial cost estimator */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Estimated Cost ($)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-zinc-500 text-sm">$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
              />
            </div>
            <span className="text-[10px] text-zinc-500 block">
              We use this value to calculate your financial savings when saved from waste! Defaults to $3.00.
            </span>
          </div>

          {/* Remaining Slider */}
          <div className="space-y-3 bg-zinc-900/20 p-4 rounded-xl border border-zinc-800/40">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Remaining Portion</label>
              <span className="text-sm font-bold text-indigo-400">{remainingPercentage}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="10"
              value={remainingPercentage}
              onChange={(e) => setRemainingPercentage(Number(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>Opened / Partial</span>
              <span>Full Package</span>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4 border-t border-zinc-800/60">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-transparent text-sm text-zinc-400 hover:text-zinc-200 transition-all font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 disabled:opacity-50 text-sm text-white transition-all font-medium flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/20"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Save Item</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
