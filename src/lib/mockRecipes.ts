export interface Recipe {
  id: string;
  name: string;
  category: string;
  prepTime: number; // in minutes
  difficulty: 'Easy' | 'Medium' | 'Hard';
  ingredients: string[]; // Normalized lower-case names
  ingredientsDisplay: string[]; // User friendly names
  instructions: string[];
  image: string; // Dynamic emoji or icon name
  calories: number;
}

export const MOCK_RECIPES: Recipe[] = [
  {
    id: 'r1',
    name: 'Creamy Spinach Pasta',
    category: 'Pasta',
    prepTime: 20,
    difficulty: 'Easy',
    ingredients: ['spinach', 'pasta', 'milk', 'cheese', 'garlic'],
    ingredientsDisplay: ['2 cups Fresh Spinach', '8oz Pasta', '1/2 cup Milk', '1/4 cup Grated Cheese', '2 cloves Garlic'],
    instructions: [
      'Boil pasta in salted water according to package directions.',
      'Sauté minced garlic in olive oil, then add spinach until wilted.',
      'Pour in milk and cheese, stirring until a smooth sauce forms.',
      'Toss in drained pasta, coat well, and serve hot with black pepper.'
    ],
    image: '🍝',
    calories: 420
  },
  {
    id: 'r2',
    name: 'Garlic Herb Roasted Chicken',
    category: 'Meat',
    prepTime: 40,
    difficulty: 'Medium',
    ingredients: ['chicken', 'garlic', 'onion', 'lemon', 'butter'],
    ingredientsDisplay: ['1 lb Chicken Breast/Thighs', '4 cloves Garlic', '1 medium Onion', '1 Lemon', '2 tbsp Butter'],
    instructions: [
      'Preheat oven to 400°F (200°C).',
      'Season chicken with salt, pepper, and fresh herbs.',
      'Place chicken in a baking dish, surround with halved onions and garlic cloves.',
      'Drizzle lemon juice and melt butter over the top.',
      'Bake for 30-35 minutes until the chicken reaches 165°F internally.'
    ],
    image: '🍗',
    calories: 510
  },
  {
    id: 'r3',
    name: 'Classic French Toast',
    category: 'Breakfast',
    prepTime: 15,
    difficulty: 'Easy',
    ingredients: ['bread', 'eggs', 'milk', 'butter', 'sugar'],
    ingredientsDisplay: ['4 slices Bread', '2 Eggs', '1/4 cup Milk', '1 tbsp Butter', '1 tsp Sugar'],
    instructions: [
      'In a shallow bowl, whisk together eggs, milk, and sugar.',
      'Dip bread slices in the egg mixture, coating both sides well.',
      'Melt butter in a skillet over medium-high heat.',
      'Fry bread slices for 2-3 minutes on each side until golden brown.',
      'Serve warm with syrup, honey, or fresh berries.'
    ],
    image: '🍞',
    calories: 320
  },
  {
    id: 'r4',
    name: 'Fresh Tomato Avocado Salad',
    category: 'Salad',
    prepTime: 10,
    difficulty: 'Easy',
    ingredients: ['tomato', 'avocado', 'onion', 'lemon', 'cucumber'],
    ingredientsDisplay: ['2 ripe Tomatoes', '1 ripe Avocado', '1/2 Red Onion', '1 tbsp Lemon Juice', '1 Cucumber'],
    instructions: [
      'Dice the tomatoes, avocado, and cucumber into bite-sized pieces.',
      'Finely slice the red onion.',
      'Combine all ingredients in a bowl.',
      'Drizzle with olive oil, lemon juice, salt, and pepper.',
      'Toss gently to avoid mashing the avocado and serve cold.'
    ],
    image: '🥗',
    calories: 180
  },
  {
    id: 'r5',
    name: 'Simple Vegetable Stir-Fry',
    category: 'Vegetarian',
    prepTime: 15,
    difficulty: 'Easy',
    ingredients: ['broccoli', 'carrot', 'onion', 'garlic', 'tofu', 'rice'],
    ingredientsDisplay: ['1 cup Broccoli florets', '1 Carrot, sliced', '1/2 Onion', '2 cloves Garlic', '7oz Tofu cubed', '1 cup Rice'],
    instructions: [
      'Cook rice according to instructions.',
      'In a wok or large pan, sauté cubed tofu in oil until lightly golden, then set aside.',
      'Sauté minced garlic and onions in the pan, then add carrots and broccoli with a splash of water.',
      'Stir-fry for 5 minutes until tender-crisp.',
      'Return tofu to the pan, toss with soy sauce, and serve over hot rice.'
    ],
    image: '🍳',
    calories: 380
  },
  {
    id: 'r6',
    name: 'Cheesy Tomato Omelette',
    category: 'Breakfast',
    prepTime: 10,
    difficulty: 'Easy',
    ingredients: ['eggs', 'cheese', 'tomato', 'butter'],
    ingredientsDisplay: ['3 Large Eggs', '1/4 cup Shredded Cheese', '1 small Tomato diced', '1 tbsp Butter'],
    instructions: [
      'Whisk eggs in a bowl with a pinch of salt and pepper.',
      'Melt butter in a non-stick frying pan over medium heat.',
      'Pour in eggs and let cook slightly, drawing the edges in with a spatula.',
      'When the bottom is set, sprinkle tomatoes and cheese over one half.',
      'Fold the omelette in half and cook for 1 more minute until cheese is melted.'
    ],
    image: '🍳',
    calories: 290
  },
  {
    id: 'r7',
    name: 'Honey Banana Oatmeal',
    category: 'Breakfast',
    prepTime: 8,
    difficulty: 'Easy',
    ingredients: ['banana', 'milk', 'cereal', 'honey'],
    ingredientsDisplay: ['1 ripe Banana, sliced', '1 cup Milk', '1/2 cup Rolled Oats (Cereal)', '1 tbsp Honey'],
    instructions: [
      'In a saucepan, bring the milk and oats to a gentle boil.',
      'Reduce heat to low and simmer for 5 minutes, stirring occasionally.',
      'Pour oatmeal into a bowl and arrange banana slices on top.',
      'Drizzle with honey and optionally add a dash of cinnamon.'
    ],
    image: '🥣',
    calories: 310
  },
  {
    id: 'r8',
    name: 'Bacon, Egg, and Cheese Tacos',
    category: 'Mexican',
    prepTime: 15,
    difficulty: 'Easy',
    ingredients: ['bacon', 'eggs', 'tortillas', 'cheese'],
    ingredientsDisplay: ['3 strips Bacon', '3 Eggs', '2 Flour Tortillas', '1/4 cup Shredded Cheese'],
    instructions: [
      'Cook bacon in a skillet until crispy, then crumble it.',
      'Whisk eggs and scramble them in the bacon fat for extra flavor.',
      'Warm the tortillas in a dry pan for 30 seconds on each side.',
      'Assemble tacos with eggs, crumbled bacon, and a generous sprinkle of cheese.',
      'Serve with salsa or hot sauce if desired.'
    ],
    image: '🌮',
    calories: 450
  },
  {
    id: 'r9',
    name: 'Beef and Broccoli Bowl',
    category: 'Meat',
    prepTime: 25,
    difficulty: 'Medium',
    ingredients: ['beef', 'broccoli', 'onion', 'garlic', 'rice'],
    ingredientsDisplay: ['1/2 lb Beef sirloin, sliced', '2 cups Broccoli', '1/2 Onion', '2 cloves Garlic', '1 cup Rice'],
    instructions: [
      'Prepare and cook rice.',
      'Sear sliced beef in a very hot skillet with oil for 2-3 minutes, then set aside.',
      'In the same skillet, cook sliced onions, garlic, and broccoli with a splash of water for 4 minutes.',
      'Return beef to the pan, add soy sauce and sugar mixture, and stir until glossy.',
      'Serve the hot beef and broccoli mixture over a bed of warm rice.'
    ],
    image: '🍚',
    calories: 560
  }
];

export interface MatchResult {
  recipe: Recipe;
  matchedIngredients: string[];
  missingIngredients: string[];
  matchCount: number;
  matchScore: number; // percentage of recipe ingredients matched
}

/**
 * Finds recipes that match a user's inventory ingredients.
 * Prioritizes recipes with the highest number of expiring matched ingredients.
 */
export function getMatchingRecipes(userIngredients: string[]): MatchResult[] {
  // Normalize user ingredients for robust matching
  const normalizedUser = userIngredients.map(i => i.toLowerCase().trim());

  const results: MatchResult[] = [];

  for (const recipe of MOCK_RECIPES) {
    const matched: string[] = [];
    const missing: string[] = [];

    for (const ingredient of recipe.ingredients) {
      // Direct or substring matching
      const found = normalizedUser.some(userIng => 
        userIng.includes(ingredient) || ingredient.includes(userIng)
      );

      if (found) {
        // Find which user ingredient matches to show it nicely
        const exactUserMatch = normalizedUser.find(userIng => 
          userIng.includes(ingredient) || ingredient.includes(userIng)
        ) || ingredient;
        matched.push(exactUserMatch);
      } else {
        missing.push(ingredient);
      }
    }

    if (matched.length > 0) {
      const matchScore = Math.round((matched.length / recipe.ingredients.length) * 100);
      results.push({
        recipe,
        matchedIngredients: matched,
        missingIngredients: missing,
        matchCount: matched.length,
        matchScore
      });
    }
  }

  // Sort by match count (descending), then by match score (descending)
  return results.sort((a, b) => {
    if (b.matchCount !== a.matchCount) {
      return b.matchCount - a.matchCount;
    }
    return b.matchScore - a.matchScore;
  });
}
