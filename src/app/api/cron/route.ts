import { NextResponse } from 'next/server';
import { getFoodItems, updateFoodItem, addNotification, getNotifications } from '@/lib/db';

function getDaysRemaining(expiryDateStr: string): number {
  const expiry = new Date(expiryDateStr);
  const today = new Date();
  expiry.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

async function runCronSync(userId: string = 'default-user') {
  const items = await getFoodItems(userId);
  const activeItems = items.filter(item => ['fresh', 'expiring_soon', 'expired'].includes(item.status));
  const currentNotifications = await getNotifications();

  let updatedCount = 0;
  let newAlertsCount = 0;

  for (const item of activeItems) {
    const daysRemaining = getDaysRemaining(item.expiryDate);
    let targetStatus: 'fresh' | 'expiring_soon' | 'expired' = 'fresh';

    if (daysRemaining <= 0) {
      targetStatus = 'expired';
    } else if (daysRemaining <= 3) {
      targetStatus = 'expiring_soon';
    }

    // Check if status changed
    if (item.status !== targetStatus) {
      await updateFoodItem(item.id, { status: targetStatus });
      updatedCount++;

      // Trigger notification if status degraded and hasn't been notified yet for this item and status
      const hasNotification = currentNotifications.some(n => 
        n.foodItemId === item.id && n.type === targetStatus
      );

      if (!hasNotification) {
        let message = '';
        if (targetStatus === 'expired') {
          message = `🚨 Oh no! Your ${item.name} has expired. Please throw it out or check if it's still usable.`;
        } else if (targetStatus === 'expiring_soon') {
          message = `⏳ Heads up! Your ${item.name} will expire in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}. Use it up!`;
        }

        if (message && (targetStatus === 'expired' || targetStatus === 'expiring_soon')) {
          await addNotification({
            foodItemId: item.id,
            foodItemName: item.name,
            type: targetStatus,
            message
          });
          newAlertsCount++;
        }
      }
    }
  }

  return { updatedCount, newAlertsCount };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'default-user';
    const result = await runCronSync(userId);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const userId = body.userId || 'default-user';
    const result = await runCronSync(userId);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
