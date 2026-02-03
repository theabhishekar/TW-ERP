// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function GET() {
  try {
    // Ensure user is authenticated
    await requireActiveUser();

    // Fetch all internal users with their department
    const users = await db.user.findMany({
      where: {
        role: { in: ['INTERNAL_USER', 'MANAGER'] },
        status: 'ACTIVE'
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        department: true
      },
      orderBy: [{ department: 'asc' }, { firstName: 'asc' }]
    });

    return NextResponse.json(users, { status: 200 });
  } catch (err: any) {
    console.error('API /api/admin/users/internal GET failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error', details: err.message },
      { status: 500 }
    );
  }
}
