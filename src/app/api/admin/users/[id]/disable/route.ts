import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// PATCH - Toggle disable/enable status for a CLIENT user (MANAGER only)
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const currentUser = await requireAdminRole();

    // Check if current user is MANAGER (disable/enable is exclusive to MANAGER)
    if (currentUser.role !== 'MANAGER') {
      return NextResponse.json(
        {
          success: false,
          error:
            'Access denied. Only MANAGER users can disable/enable other users.'
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Get the user to be disabled/enabled
    const userToUpdate = await db.user.findUnique({
      where: { id }
    });

    if (!userToUpdate) {
      return NextResponse.json(
        {
          success: false,
          error: 'User not found'
        },
        { status: 404 }
      );
    }

    // Check if user is CLIENT (can only disable/enable CLIENT users)
    if (userToUpdate.role !== 'CLIENT') {
      return NextResponse.json(
        {
          success: false,
          error: 'Can only disable/enable CLIENT users'
        },
        { status: 400 }
      );
    }

    // Toggle the disabled status
    const newDisabledStatus = !userToUpdate.isDisabled;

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
      message: `User successfully ${newDisabledStatus ? 'disabled' : 'enabled'}`,
      user: updatedUser
    });
  } catch (error: any) {
    console.error('Error updating user disabled status:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to update user status'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
