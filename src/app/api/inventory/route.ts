import { NextResponse } from 'next/server';
import { getFoodItems, createFoodItem, IFoodItem } from '@/lib/db';
import { predictShelfLife } from '@/lib/shelfLife';

// Helper to calculate difference in days
function getDaysRemaining(expiryDateStr: string): number {
  const expiry = new Date(expiryDateStr);
  const today = new Date();
  
  // Set times to midnight for precise day calculation
  expiry.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'default-user';
    const all = searchParams.get('all') === 'true'; // If true, return inactive items too

    let items = await getFoodItems(userId);

    // Sort by days remaining (ascending) for active items
    if (!all) {
      items = items.filter(item => ['fresh', 'expiring_soon', 'expired'].includes(item.status));
      
      items.sort((a, b) => {
        const daysA = getDaysRemaining(a.expiryDate);
        const daysB = getDaysRemaining(b.expiryDate);
        return daysA - daysB;
      });
    } else {
      // Sort by purchase/creation date descending for history
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    return NextResponse.json({ success: true, data: items });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'default-user', name, remainingPercentage = 100, estimatedCost = 3 } = body;
    let { category, purchaseDate, expiryDate } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }

    // Set default purchase date to today if missing
    if (!purchaseDate) {
      purchaseDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    }

    // Smart autofill logic: if category or expiryDate is missing, predict using shelfLife helper
    const shelfLifePrediction = predictShelfLife(name);
    
    if (!category) {
      category = shelfLifePrediction.category;
    }

    if (!expiryDate) {
      const pDate = new Date(purchaseDate);
      pDate.setDate(pDate.getDate() + shelfLifePrediction.days);
      expiryDate = pDate.toISOString().split('T')[0];
    }

    // Determine initial status based on expiry date
    const daysRemaining = getDaysRemaining(expiryDate);
    let status: 'fresh' | 'expiring_soon' | 'expired' = 'fresh';
    if (daysRemaining <= 0) {
      status = 'expired';
    } else if (daysRemaining <= 3) {
      status = 'expiring_soon';
    }

    const newItem = await createFoodItem({
      userId,
      name,
      category,
      purchaseDate,
      expiryDate,
      status,
      remainingPercentage: Number(remainingPercentage),
      estimatedCost: Number(estimatedCost)
    });

    return NextResponse.json({ success: true, data: newItem });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
