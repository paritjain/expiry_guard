export interface ShelfLifeInfo {
  category: 'Dairy' | 'Produce' | 'Meat' | 'Pantry' | 'Bakery' | 'Beverages' | 'Other';
  days: number;
}

export const SHELF_LIFE_DICT: Record<string, ShelfLifeInfo> = {
  // Dairy
  milk: { category: 'Dairy', days: 7 },
  cheese: { category: 'Dairy', days: 14 },
  yogurt: { category: 'Dairy', days: 10 },
  butter: { category: 'Dairy', days: 30 },
  eggs: { category: 'Dairy', days: 21 },
  cream: { category: 'Dairy', days: 7 },
  sourcream: { category: 'Dairy', days: 14 },
  cottagecheese: { category: 'Dairy', days: 10 },

  // Produce
  apple: { category: 'Produce', days: 21 },
  banana: { category: 'Produce', days: 5 },
  tomato: { category: 'Produce', days: 7 },
  spinach: { category: 'Produce', days: 4 },
  lettuce: { category: 'Produce', days: 5 },
  onion: { category: 'Produce', days: 30 },
  potato: { category: 'Produce', days: 45 },
  avocado: { category: 'Produce', days: 4 },
  lemon: { category: 'Produce', days: 14 },
  lime: { category: 'Produce', days: 14 },
  garlic: { category: 'Produce', days: 60 },
  carrot: { category: 'Produce', days: 21 },
  broccoli: { category: 'Produce', days: 7 },
  cucumber: { category: 'Produce', days: 6 },
  strawberry: { category: 'Produce', days: 3 },
  blueberry: { category: 'Produce', days: 7 },
  raspberry: { category: 'Produce', days: 3 },
  orange: { category: 'Produce', days: 14 },
  grapes: { category: 'Produce', days: 7 },
  bellpepper: { category: 'Produce', days: 7 },
  mushroom: { category: 'Produce', days: 5 },

  // Meat
  chicken: { category: 'Meat', days: 3 },
  beef: { category: 'Meat', days: 4 },
  pork: { category: 'Meat', days: 4 },
  fish: { category: 'Meat', days: 2 },
  salmon: { category: 'Meat', days: 2 },
  shrimp: { category: 'Meat', days: 2 },
  bacon: { category: 'Meat', days: 7 },
  sausage: { category: 'Meat', days: 5 },
  turkey: { category: 'Meat', days: 3 },
  tofu: { category: 'Meat', days: 10 },

  // Pantry
  rice: { category: 'Pantry', days: 365 },
  pasta: { category: 'Pantry', days: 365 },
  flour: { category: 'Pantry', days: 180 },
  cereal: { category: 'Pantry', days: 90 },
  beans: { category: 'Pantry', days: 365 },
  cannedtomatoes: { category: 'Pantry', days: 730 },
  peanutbutter: { category: 'Pantry', days: 180 },
  honey: { category: 'Pantry', days: 1000 },
  sugar: { category: 'Pantry', days: 730 },
  oil: { category: 'Pantry', days: 360 },

  // Bakery
  bread: { category: 'Bakery', days: 6 },
  tortillas: { category: 'Bakery', days: 10 },
  bagels: { category: 'Bakery', days: 7 },
  muffins: { category: 'Bakery', days: 4 },
  croissants: { category: 'Bakery', days: 3 },

  // Beverages
  orangejuice: { category: 'Beverages', days: 10 },
  applejuice: { category: 'Beverages', days: 14 },
  soda: { category: 'Beverages', days: 180 },
  milkalternative: { category: 'Beverages', days: 14 }, // almond, soy, etc.
  beer: { category: 'Beverages', days: 120 },
  wine: { category: 'Beverages', days: 7 }
};

/**
 * Predict category and shelf life days for a given food name.
 * Performs a case-insensitive sub-string check.
 */
export function predictShelfLife(name: string): ShelfLifeInfo {
  const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  // Try exact match or direct startsWith/endsWith match
  for (const key of Object.keys(SHELF_LIFE_DICT)) {
    if (cleanName === key || cleanName.includes(key)) {
      return SHELF_LIFE_DICT[key];
    }
  }

  // Fallback for generic terms
  if (cleanName.includes('fruit') || cleanName.includes('berry') || cleanName.includes('veg')) {
    return { category: 'Produce', days: 7 };
  }
  if (cleanName.includes('meat') || cleanName.includes('steak')) {
    return { category: 'Meat', days: 4 };
  }
  if (cleanName.includes('juice') || cleanName.includes('drink')) {
    return { category: 'Beverages', days: 10 };
  }
  if (cleanName.includes('bun') || cleanName.includes('roll') || cleanName.includes('cake')) {
    return { category: 'Bakery', days: 5 };
  }

  // Default fallback
  return { category: 'Other', days: 7 };
}
