import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';

export async function POST(req: Request) {
  await requireAdminRole();
  try {
    // Delete all orders first (if they depend on projects)
    await db.order.deleteMany({});
    // Delete all projects
    await db.project.deleteMany({});
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}
