// @ts-nocheck
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Disable update permission
    await db.cRMIntake.update({
      where: { userId: user.id },
      data: { canUpdate: false }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error disabling update permission:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
