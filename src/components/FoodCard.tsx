'use client';

import React, { useState } from 'react';
import { IFoodItem } from '@/lib/db';
import { useApp } from '@/context/AppContext';
import { Check, Trash2, Calendar, MoreVertical, Sparkles } from 'lucide-react';

interface FoodCardProps {
  item: IFoodItem;
}

export default function FoodCard({ item }: FoodCardProps) {
  const { updateItemStatus, deleteItem } = useApp();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const getDaysRemaining = (expiryDateStr: string): number => {
    const expiry = new Date(expiryDateStr);
    const today = new Date();
    expiry.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysRemaining = getDaysRemaining(item.expiryDate);

  // Category Emoji Helper
  const getCategoryEmoji = (cat: string) => {
    switch (cat) {
      case 'Dairy': return '🥛';
      case 'Produce': return '🥦';
      case 'Meat': return '🥩';
      case 'Pantry': return '🥫';
      case 'Bakery': return '🍞';
      case 'Beverages': return '🥤';
      default: return '📦';
    }
  };

  // Status Styling Helper
  const getStatusStyles = () => {
    if (item.status === 'consumed') {
      return {
        cardClass: 'bg-zinc-900/10 border-zinc-900 opacity-60 text-zinc-500',
        badgeClass: 'bg-zinc-900 border-zinc-800 text-zinc-500',
        badgeText: 'Consumed',
        barColor: 'bg-zinc-700',
        countdownText: 'Saved!',
        countdownClass: 'text-zinc-500'
      };
    }
    if (item.status === 'wasted') {
      return {
        cardClass: 'bg-zinc-900/10 border-zinc-900 opacity-60 text-zinc-500',
        badgeClass: 'bg-zinc-900 border-zinc-800 text-zinc-500',
        badgeText: 'Wasted',
        barColor: 'bg-zinc-800',
        countdownText: 'Wasted',
        countdownClass: 'text-zinc-600'
      };
    }

    if (daysRemaining <= 0) {
      return {
        cardClass: 'glass-panel-glow-red animate-pulse-slow',
        badgeClass: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
        badgeText: 'Expired',
        barColor: 'bg-rose-500',
        countdownText: daysRemaining === 0 
          ? 'Expires today!' 
          : `Expired ${Math.abs(daysRemaining)} day${Math.abs(daysRemaining) > 1 ? 's' : ''} ago`,
        countdownClass: 'text-rose-400 font-semibold'
      };
    }
    if (daysRemaining <= 3) {
      return {
        cardClass: 'glass-panel-glow-yellow',
        badgeClass: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
        badgeText: 'Expiring Soon',
        barColor: 'bg-amber-500',
        countdownText: daysRemaining === 1 
          ? 'Expires tomorrow' 
          : `Expires in ${daysRemaining} days`,
        countdownClass: 'text-amber-400 font-semibold'
      };
    }
    return {
      cardClass: 'glass-panel-glow-green',
      badgeClass: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
      badgeText: 'Fresh',
      barColor: 'bg-emerald-500',
      countdownText: `Expires in ${daysRemaining} days`,
      countdownClass: 'text-zinc-400'
    };
  };

  const styles = getStatusStyles();

  const handleAction = async (status: 'consumed' | 'wasted') => {
    setIsUpdating(true);
    await updateItemStatus(item.id, status);
    setIsUpdating(false);
  };

  const handleDelete = async () => {
    if (confirm(`Remove ${item.name} from inventory?`)) {
      setIsDeleting(true);
      await deleteItem(item.id);
      setIsDeleting(false);
    }
  };

  return (
    <div 
      className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 relative group overflow-hidden ${styles.cardClass} ${
        (item.status === 'consumed' || item.status === 'wasted') ? '' : 'hover:scale-[1.02]'
      }`}
    >
      {/* Sparkle background decoration for fresh/expiring items */}
      {['fresh', 'expiring_soon'].includes(item.status) && (
        <span className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-tr from-transparent via-white/5 to-transparent rounded-full rotate-45 pointer-events-none group-hover:translate-x-3 group-hover:-translate-y-3 transition-transform duration-500" />
      )}

      {/* Top Bar */}
      <div>
        <div className="flex items-center justify-between mb-3 text-xs">
          <div className="flex gap-2">
            <span className="text-base" title={item.category}>
              {getCategoryEmoji(item.category)}
            </span>
            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold tracking-wide ${styles.badgeClass}`}>
              {styles.badgeText}
            </span>
          </div>
          
          <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-1 rounded-md text-zinc-500 hover:text-rose-400 hover:bg-zinc-800/40 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
            title="Delete permanently"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Content Name */}
        <h3 className={`text-base font-semibold tracking-tight ${
          ['consumed', 'wasted'].includes(item.status) ? 'line-through' : 'text-zinc-100'
        }`}>
          {item.name}
        </h3>

        {/* Date Countdown Ticker */}
        <div className="mt-2 flex items-center gap-1.5 text-xs">
          <Calendar className="w-3.5 h-3.5 text-zinc-500" />
          <span className={styles.countdownClass}>{styles.countdownText}</span>
        </div>
      </div>

      {/* Bottom portion: portion slider/metrics and buttons */}
      <div className="mt-6 space-y-4">
        {/* Remaining Portion gauge */}
        {item.remainingPercentage > 0 && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] text-zinc-500">
              <span>Portion Remaining</span>
              <span className="font-semibold">{item.remainingPercentage}%</span>
            </div>
            <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${styles.barColor}`} 
                style={{ width: `${item.remainingPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Panel */}
        {['fresh', 'expiring_soon', 'expired'].includes(item.status) && (
          <div className="flex gap-2 pt-2 border-t border-zinc-800/40">
            {/* Ate It! */}
            <button
              onClick={() => handleAction('consumed')}
              disabled={isUpdating}
              className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/20 hover:border-emerald-500 text-xs font-semibold tracking-wide transition-all flex items-center justify-center gap-1 group/btn shadow-md hover:shadow-emerald-500/10 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
              I Ate It
            </button>

            {/* Wasted it */}
            <button
              onClick={() => handleAction('wasted')}
              disabled={isUpdating}
              className="flex-1 py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 hover:border-rose-500 text-xs font-semibold tracking-wide transition-all flex items-center justify-center gap-1 group/btn shadow-md hover:shadow-rose-500/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
              Threw Out
            </button>
          </div>
        )}

        {/* History Log Footnote */}
        {['consumed', 'wasted'].includes(item.status) && (
          <div className="text-[10px] text-zinc-600 border-t border-zinc-900/60 pt-2 flex items-center justify-between">
            <span>Marked {item.status === 'consumed' ? 'Saved' : 'Wasted'}</span>
            <span>Est. Cost: ${item.estimatedCost.toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
