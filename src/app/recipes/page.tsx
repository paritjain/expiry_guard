'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { MatchResult, Recipe } from '@/lib/mockRecipes';
import { 
  UtensilsCrossed, 
  Clock, 
  Flame, 
  Check, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  ChefHat, 
  Sparkles,
  Award
} from 'lucide-react';

export default function Recipes() {
  const { items, updateItemStatus } = useApp();
  const [recipes, setRecipes] = useState<MatchResult[]>([]);
  const [loadingRecipes, setLoadingRecipes] = useState(true);
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<{ active: boolean; recipeName: string } | null>(null);

  // Active items for recipe mapping
  const activeItems = items.filter(item => ['fresh', 'expiring_soon', 'expired'].includes(item.status));
  const activeIngredientNames = activeItems.map(item => item.name);

  const fetchRecommendations = async () => {
    try {
      setLoadingRecipes(true);
      const res = await fetch('/api/recipes');
      const data = await res.json();
      if (data.success) {
        setRecipes(data.data);
      }
    } catch (e) {
      console.error('Error fetching recipes:', e);
    } finally {
      setLoadingRecipes(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [items]); // Re-fetch when items count or status shifts

  const toggleExpand = (id: string) => {
    setExpandedRecipeId(prev => prev === id ? null : id);
  };

  // Magic "Cooked This!" handler
  const handleCookRecipe = async (match: MatchResult) => {
    const matched = match.matchedIngredients;
    
    // Find item IDs in active inventory that matched these ingredients
    const itemsToMarkConsumed = activeItems.filter(item => 
      matched.some(matchedIng => 
        item.name.toLowerCase().includes(matchedIng.toLowerCase()) || 
        matchedIng.toLowerCase().includes(item.name.toLowerCase())
      )
    );

    if (itemsToMarkConsumed.length === 0) return;

    // Trigger updates
    for (const item of itemsToMarkConsumed) {
      await updateItemStatus(item.id, 'consumed');
    }

    // Trigger celebration toast!
    setCelebration({
      active: true,
      recipeName: match.recipe.name
    });

    setTimeout(() => {
      setCelebration(null);
    }, 5000);
  };

  return (
    <div className="space-y-6 animate-slide-up relative">
      
      {/* Celebration Modal Toast */}
      {celebration?.active && (
        <div className="fixed bottom-6 right-6 z-50 p-5 rounded-2xl glass-panel-glow-green border-emerald-500/35 max-w-sm flex items-center gap-3 shadow-2xl animate-float">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6 text-emerald-400 glow-green" />
          </div>
          <div>
            <h4 className="font-bold text-zinc-100 text-sm">Eco-Chef Accomplishment!</h4>
            <p className="text-zinc-400 text-xs mt-0.5 leading-relaxed">
              Cooked <strong>{celebration.recipeName}</strong>! All matched expiring ingredients marked as Eaten. Saved money and reduced waste! 🌟
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
          <UtensilsCrossed className="w-5 h-5 text-indigo-400 glow-indigo" /> "Use It Up" Recipe Generator
        </h2>
        <p className="text-xs text-zinc-500">
          Smart matching algorithm suggests recipes that make use of ingredients currently in your pantry, prioritizing those closest to expiring!
        </p>
      </div>

      {/* Recommendations Display */}
      {loadingRecipes ? (
        <div className="space-y-4">
          {[1, 2].map(idx => (
            <div key={idx} className="h-48 bg-zinc-900/40 border border-zinc-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl border-zinc-900 text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-zinc-900/60 border border-zinc-800 flex items-center justify-center text-2xl">
            👨‍🍳
          </div>
          <div className="space-y-2">
            <h3 className="text-zinc-200 font-bold">No active recipe matches</h3>
            <p className="text-zinc-500 text-xs max-w-sm mx-auto">
              Add some ingredients to your active inventory (e.g. Bread, Eggs, Milk, Chicken, Spinach, Cheese) to see smart recipe options generated automatically!
            </p>
          </div>
          <div className="p-4 rounded-xl border border-zinc-850 bg-zinc-950/20 text-xs text-zinc-400 max-w-md">
            💡 <strong>Pantry Tip:</strong> Add staple items and mark them as expiring. The algorithm matches sub-strings and auto-recommends items dynamically.
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Dashboard info widget */}
          <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-xs text-indigo-300 flex items-center gap-2 max-w-3xl">
            <Sparkles className="w-4 h-4 text-indigo-400 glow-indigo" />
            <span>
              Generated <strong>{recipes.length} customized recipe match{recipes.length > 1 ? 'es' : ''}</strong> from your active pantry ingredients. Cooking any recipe will save those ingredients from the trash!
            </span>
          </div>

          {/* Recipes Listing */}
          <div className="grid grid-cols-1 gap-6">
            {recipes.map((match) => {
              const { recipe, matchedIngredients, missingIngredients, matchScore } = match;
              const isExpanded = expandedRecipeId === recipe.id;

              return (
                <div 
                  key={recipe.id}
                  className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isExpanded 
                      ? 'bg-zinc-900/40 border-zinc-800 shadow-xl' 
                      : 'glass-panel hover:border-zinc-700/60'
                  }`}
                >
                  {/* Card Header Section */}
                  <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Visual details */}
                    <div className="flex items-start gap-4">
                      <div className="text-3xl p-3 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 flex items-center justify-center flex-shrink-0 animate-float">
                        {recipe.image}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                            {recipe.category}
                          </span>
                          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                            🔥 {matchScore}% Ingredients Matched
                          </span>
                        </div>
                        <h3 className="text-lg font-bold tracking-tight text-zinc-100">{recipe.name}</h3>
                        
                        {/* Quick meta stats */}
                        <div className="flex items-center gap-3 text-xs text-zinc-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {recipe.prepTime} mins
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <ChefHat className="w-3.5 h-3.5" /> {recipe.difficulty}
                          </span>
                          <span>•</span>
                          <span>
                            {recipe.calories} kcal
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Panel */}
                    <div className="flex items-center gap-3 self-end md:self-center">
                      <button
                        onClick={() => toggleExpand(recipe.id)}
                        className="px-4 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        {isExpanded ? (
                          <>Hide Recipe <ChevronUp className="w-4 h-4" /></>
                        ) : (
                          <>View Steps <ChevronDown className="w-4 h-4" /></>
                        )}
                      </button>

                      <button
                        onClick={() => handleCookRecipe(match)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-all flex items-center gap-1 shadow-lg shadow-emerald-600/10 cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Cooked This!
                      </button>
                    </div>
                  </div>

                  {/* Ingredients breakdown ribbon */}
                  <div className="px-5 py-3 border-t border-zinc-900 bg-zinc-950/40 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                    {/* Matched Ingredients */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-zinc-500 font-medium">Use Up:</span>
                      {recipe.ingredients.map((ing) => {
                        const isMatched = matchedIngredients.some(mi => 
                          mi.toLowerCase().includes(ing) || ing.includes(mi.toLowerCase())
                        );
                        if (!isMatched) return null;
                        return (
                          <span 
                            key={ing}
                            className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium capitalize flex items-center gap-0.5"
                          >
                            <Check className="w-3 h-3" /> {ing}
                          </span>
                        );
                      })}
                    </div>

                    {/* Missing Ingredients */}
                    {missingIngredients.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap border-l border-zinc-800 pl-6">
                        <span className="text-zinc-500 font-medium">Buy or Skip:</span>
                        {missingIngredients.map((ing) => (
                          <span 
                            key={ing}
                            className="px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-500 border border-zinc-800 font-normal capitalize flex items-center gap-0.5"
                          >
                            <HelpCircle className="w-3 h-3 text-zinc-600" /> {ing}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Expanded instructions panel */}
                  {isExpanded && (
                    <div className="p-6 border-t border-zinc-900 bg-zinc-950/20 grid grid-cols-1 md:grid-cols-5 gap-6 animate-slide-up">
                      {/* Left: Ingredients list */}
                      <div className="md:col-span-2 space-y-3">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Required Portions</h4>
                        <ul className="space-y-2 text-xs">
                          {recipe.ingredientsDisplay.map((ingText, idx) => {
                            // Determine if this item is in the matched array
                            const ingName = recipe.ingredients[idx];
                            const isMatched = matchedIngredients.some(mi => 
                              mi.toLowerCase().includes(ingName) || ingName.includes(mi.toLowerCase())
                            );

                            return (
                              <li 
                                key={ingText}
                                className={`p-2.5 rounded-xl border flex items-center justify-between ${
                                  isMatched 
                                    ? 'bg-emerald-500/5 border-emerald-500/10 text-zinc-200' 
                                    : 'bg-zinc-900/50 border-zinc-900 text-zinc-400'
                                }`}
                              >
                                <span>{ingText}</span>
                                {isMatched ? (
                                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full font-bold">
                                    Have it!
                                  </span>
                                ) : (
                                  <span className="text-[10px] bg-zinc-900 text-zinc-500 px-1.5 py-0.5 rounded-full border border-zinc-800">
                                    Missing
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      {/* Right: Steps */}
                      <div className="md:col-span-3 space-y-3">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Preparation Instructions</h4>
                        <ol className="space-y-4">
                          {recipe.instructions.map((step, idx) => (
                            <li key={idx} className="flex gap-3 text-xs leading-relaxed text-zinc-300">
                              <span className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 font-bold">
                                {idx + 1}
                              </span>
                              <p className="mt-0.5">{step}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
