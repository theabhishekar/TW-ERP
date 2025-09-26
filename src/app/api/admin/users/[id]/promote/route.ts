import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// PATCH - Promote a CLIENT user to INTERNAL_USER (ADMIN and MANAGER)
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const currentUser = await requireAdminRole();

    // Check if current user is ADMIN or MANAGER (promote is for ADMIN and MANAGER)
    if (currentUser.role !== 'ADMIN' && currentUser.role !== 'MANAGER') {
      return NextResponse.json(
        {
          success: false,
          error:
            'Access denied. Only ADMIN and MANAGER users can promote other users.'
        },
        { status: 403 }
      );
    }

    const { id } = await params; // Get the user to be promoted
    const userToPromote = await db.user.findUnique({
      where: { id }
    });

    if (!userToPromote) {
      return NextResponse.json(
        {
          success: false,
          error: 'User not found'
        },
        { status: 404 }
      );
    }

    // Check if user is CLIENT (can only promote CLIENT users)
    if (userToPromote.role !== 'CLIENT') {
      return NextResponse.json(
        {
          success: false,
          error: 'Can only promote CLIENT users to INTERNAL_USER'
        },
        { status: 400 }
      );
    }

    // Promote the user to INTERNAL_USER
    const updatedUser = await db.user.update({
      where: { id },
      data: {
        role: 'INTERNAL_USER'
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true
      }
    });

    return NextResponse.json({
      success: true,
      message: 'User successfully promoted to INTERNAL_USER',
      user: updatedUser
    });
  } catch (error: any) {
    console.error('Error promoting user:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to promote user'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
