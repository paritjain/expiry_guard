import { NextResponse } from 'next/server';
import { getNotifications, markNotificationAsRead, clearAllNotifications } from '@/lib/db';

export async function GET() {
  try {
    const alerts = await getNotifications();
    return NextResponse.json({ success: true, data: alerts });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { id, all = false } = body;

    if (all) {
      // Simulate marking all as read (or clear them, but marking read is fine)
      const alerts = await getNotifications();
      for (const alert of alerts) {
        if (!alert.read) {
          await markNotificationAsRead(alert.id);
        }
      }
      return NextResponse.json({ success: true, message: 'All notifications marked as read' });
    }

    if (!id) {
      return NextResponse.json({ success: false, error: 'Notification ID is required' }, { status: 400 });
    }

    const updated = await markNotificationAsRead(id);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Notification not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Notification marked as read' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await clearAllNotifications();
    return NextResponse.json({ success: true, message: 'All notifications cleared' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
