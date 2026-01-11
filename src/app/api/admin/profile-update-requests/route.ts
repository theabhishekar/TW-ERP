// @ts-nocheck
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || !['ADMIN', 'MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const requests = await db.profileUpdateRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            crmIntake: true
          }
        },
        reviewedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: { requestedAt: 'desc' }
    });

    return NextResponse.json({ data: requests });
  } catch (error) {
    console.error('Profile update requests fetch error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
