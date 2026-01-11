// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// DEPRECATED: This endpoint is deprecated. Use /status endpoint instead.
// Redirect to the new status endpoint
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  // Redirect to the new status endpoint
  return NextResponse.json(
    {
      success: false,
      error:
        'This endpoint is deprecated. Please use /api/admin/users/' +
        id +
        '/status instead.',
      redirectTo: `/api/admin/users/${id}/status`
    },
    { status: 410 } // Gone
  );
}
