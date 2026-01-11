// @ts-nocheck
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { zohoService } from '@/lib/zoho';

/**
 * POST /api/zoho/test-connection
 * Test Zoho CRM connection by attempting to get an access token
 */
export async function POST() {
  try {
    const user = await getCurrentUser();

    // Only allow admins to test the connection
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Try to get an access token
    const token = await (zohoService as any).getAccessToken();

    return NextResponse.json({
      success: true,
      message: 'Successfully connected to Zoho CRM',
      hasToken: !!token
    });
  } catch (error) {
    console.error('Zoho connection test failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Connection failed'
      },
      { status: 500 }
    );
  }
}
