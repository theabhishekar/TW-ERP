// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';
import {
  canManageUser,
  canSuspendUser,
  getToggleAction,
  getNewStatus,
  UserWithStatus,
  UserStatus
} from '@/lib/user-status';

// Helper function to ensure we always return proper JSON
function createErrorResponse(
  message: string,
  status: number = 500,
  details?: any
) {
  const response = {
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
    ...(details && process.env.NODE_ENV === 'development' ? { details } : {})
  };

  console.error('API Error Response:', response);
  return NextResponse.json(response, { status });
}

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// PATCH - Toggle suspend/activate status for a user
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  console.log('Status toggle API called');
  console.log('Environment:', process.env.NODE_ENV);
  console.log('Request method:', request.method);
  console.log('Request URL:', request.url);

  try {
    // Authenticate user first
    let currentUser;
    try {
      currentUser = await requireAdminRole();
      console.log('Current user authenticated:', currentUser.role);
    } catch (authError: any) {
      console.error('Authentication error:', authError.message);
      return createErrorResponse(
        'Authentication failed',
        401,
        authError.message
      );
    }

    let userId;
    try {
      const resolvedParams = await params;
      userId = resolvedParams.id;
      console.log('Target user ID:', userId);

      if (!userId || typeof userId !== 'string') {
        return createErrorResponse('Invalid user ID provided', 400);
      }
    } catch (paramError: any) {
      console.error('Error getting params:', paramError.message);
      return createErrorResponse(
        'Error processing request parameters',
        400,
        paramError.message
      );
    }

    // Get the user to be suspended/activated
    let targetUser;
    try {
      targetUser = await db.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true
        }
      });
      console.log(
        'Target user found:',
        targetUser?.email,
        'Status:',
        targetUser?.status
      );
    } catch (findError: any) {
      console.error('Database error finding user:', findError.message);
      return createErrorResponse(
        'Database error while finding user',
        500,
        findError.message
      );
    }

    if (!targetUser) {
      console.log('User not found with ID:', userId);
      return createErrorResponse('User not found', 404);
    }

    // Type the users for the status system
    const managerUser: UserWithStatus = {
      id: currentUser.id,
      role: currentUser.role as any,
      status: 'ACTIVE', // Admin/Manager users are assumed active
      email: currentUser.email,
      firstName: currentUser.firstName,
      lastName: currentUser.lastName
    };

    const targetUserWithStatus: UserWithStatus = {
      id: targetUser.id,
      role: targetUser.role as any,
      status: targetUser.status as UserStatus,
      email: targetUser.email,
      firstName: targetUser.firstName,
      lastName: targetUser.lastName
    };

    // Check if current user can suspend/activate the target user
    let canSuspend;
    try {
      canSuspend = canSuspendUser(managerUser, targetUserWithStatus);
      console.log('Permission check result:', canSuspend);
    } catch (permissionError: any) {
      console.error('Permission check error:', permissionError.message);
      return createErrorResponse(
        'Error checking permissions',
        500,
        permissionError.message
      );
    }

    if (!canSuspend) {
      console.log(
        'Access denied for user:',
        currentUser.role,
        'suspending/activating:',
        targetUser.role
      );
      return createErrorResponse(
        `Access denied. ${currentUser.role} users can only suspend/activate ${
          currentUser.role === 'MANAGER' ? 'INTERNAL_USER' : 'lower-level'
        } users. Cannot suspend/activate CLIENT users.`,
        403
      );
    }

    // Get the new status after toggle
    const action = getToggleAction(targetUserWithStatus);
    const newStatus = getNewStatus(targetUserWithStatus.status);
    console.log('Action to perform:', action, 'New status:', newStatus);

    // Update the user's status
    let updatedUser;
    try {
      updatedUser = await db.user.update({
        where: { id: userId },
        data: {
          status: newStatus
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true
        }
      });
      console.log(
        'User successfully updated:',
        updatedUser.email,
        'New status:',
        updatedUser.status
      );
    } catch (updateError: any) {
      console.error('Database error updating user:', updateError.message);
      return createErrorResponse(
        'Database error while updating user',
        500,
        updateError.message
      );
    }

    // Success response
    const successResponse = {
      success: true,
      message: `User successfully ${action}d`,
      user: updatedUser,
      action: action,
      timestamp: new Date().toISOString()
    };

    console.log('Success response:', successResponse);
    return NextResponse.json(successResponse);
  } catch (error: any) {
    console.error('Unexpected error toggling user status:', error);
    console.error('Error stack:', error.stack);

    // Ensure we always return a proper JSON response
    return createErrorResponse(
      'Internal server error occurred',
      500,
      error?.message || 'Unknown error'
    );
  }
}
