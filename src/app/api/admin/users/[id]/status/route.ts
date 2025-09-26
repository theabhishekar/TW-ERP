import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';
import {
  canManageUser,
  getToggleAction,
  UserWithStatus
} from '@/lib/user-status';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// PATCH - Toggle suspend/activate status for a user
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const currentUser = await requireAdminRole();
    const { id } = await params;

    // Get the user to be suspended/activated
    const targetUser = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isDisabled: true
      }
    });

    if (!targetUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'User not found'
        },
        { status: 404 }
      );
    }

    // Type the users for the status system
    const managerUser: UserWithStatus = {
      id: currentUser.id,
      role: currentUser.role as any,
      isDisabled: false, // Admin/Manager users are assumed active
      email: currentUser.email,
      firstName: currentUser.firstName,
      lastName: currentUser.lastName
    };

    const targetUserWithStatus: UserWithStatus = {
      id: targetUser.id,
      role: targetUser.role as any,
      isDisabled: targetUser.isDisabled,
      email: targetUser.email,
      firstName: targetUser.firstName,
      lastName: targetUser.lastName
    };

    // Check if current user can manage the target user
    if (!canManageUser(managerUser, targetUserWithStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Access denied. ${currentUser.role} users can only manage ${
            currentUser.role === 'MANAGER' ? 'CLIENT' : 'lower-level'
          } users.`
        },
        { status: 403 }
      );
    }

    // Toggle the user's disabled status
    const action = getToggleAction(targetUserWithStatus);
    const newDisabledStatus = action === 'suspend';

    // Update the user's disabled status
    const updatedUser = await db.user.update({
      where: { id },
      data: {
        isDisabled: newDisabledStatus
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isDisabled: true
      }
    });

    return NextResponse.json({
      success: true,
      message: `User successfully ${action}ed`,
      user: updatedUser,
      action: action
    });
  } catch (error: any) {
    console.error('Error toggling user status:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error'
      },
      { status: 500 }
    );
  }
}
