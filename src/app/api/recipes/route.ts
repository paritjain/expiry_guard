import { NextResponse } from 'next/server';
import { getFoodItems } from '@/lib/db';
import { getMatchingRecipes } from '@/lib/mockRecipes';

// Helper to calculate difference in days
function getDaysRemaining(expiryDateStr: string): number {
  const expiry = new Date(expiryDateStr);
  const today = new Date();
  expiry.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'default-user';

    const items = await getFoodItems(userId);

    // Filter active items that are not consumed/wasted
    const activeItems = items.filter(item => 
      ['fresh', 'expiring_soon', 'expired'].includes(item.status)
    );

    // Sort by shortest days remaining so we prioritize items that are closest to expiring
    activeItems.sort((a, b) => {
      const daysA = getDaysRemaining(a.expiryDate);
      const daysB = getDaysRemaining(b.expiryDate);
      return daysA - daysB;
    });

    // Extract ingredients names
    const activeIngredientNames = activeItems.map(item => item.name);

    // Find matches
    const recommendations = getMatchingRecipes(activeIngredientNames);

    return NextResponse.json({ 
      success: true, 
      data: recommendations 
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
