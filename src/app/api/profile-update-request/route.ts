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

    // Check if there's already a pending request
    const existingRequest = await db.profileUpdateRequest.findFirst({
      where: {
        userId: user.id,
        status: 'PENDING'
      }
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: 'You already have a pending profile update request' },
        { status: 400 }
      );
    }

    // Create new profile update request
    const request = await db.profileUpdateRequest.create({
      data: {
        userId: user.id
      }
    });

    // Create support request for tracking
    await db.supportRequest.create({
      data: {
        title: 'Profile Update Request',
        description: `User ${user.firstName} ${user.lastName} (${user.email}) has requested to update their profile information.`,
        category: 'crm_update_request',
        requestedById: user.id,
        priority: 'MEDIUM'
      }
    });

    return NextResponse.json({ success: true, data: request });
  } catch (error) {
    console.error('Profile update request error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const request = await db.profileUpdateRequest.findFirst({
      where: { userId: user.id },
      orderBy: { requestedAt: 'desc' }
    });

    return NextResponse.json({ data: request });
  } catch (error) {
    console.error('Profile update request fetch error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
