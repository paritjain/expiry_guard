import { NextResponse } from 'next/server';
import { updateFoodItem, deleteFoodItem, getFoodItemById } from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, remainingPercentage } = body;

    const existingItem = await getFoodItemById(id);
    if (!existingItem) {
      return NextResponse.json({ success: false, error: 'Food item not found' }, { status: 404 });
    }

    const updates: any = {};
    if (status !== undefined) {
      updates.status = status;
      // If marked consumed or wasted, automatically mark remaining percentage as 0
      if (status === 'consumed' || status === 'wasted') {
        updates.remainingPercentage = 0;
      }
    }
    if (remainingPercentage !== undefined) {
      updates.remainingPercentage = Number(remainingPercentage);
      
      // Auto-update status if it's currently active and percentage is 0
      if (Number(remainingPercentage) === 0 && ['fresh', 'expiring_soon', 'expired'].includes(existingItem.status)) {
        updates.status = 'consumed'; // default to consumed
      }
    }

    const updatedItem = await updateFoodItem(id, updates);

    return NextResponse.json({ success: true, data: updatedItem });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await deleteFoodItem(id);
    
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Food item not found or could not be deleted' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Item deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
