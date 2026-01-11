// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET - Fetch all users (for INTERNAL_USER and ADMIN only)
export async function GET() {
  try {
    const user = await requireInternalRole();

    const users = await db.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        createdAt: true
      },
      orderBy: {
        firstName: 'asc'
      }
    });

    return NextResponse.json({
      success: true,
      users
    });
  } catch (error: any) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch users'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
