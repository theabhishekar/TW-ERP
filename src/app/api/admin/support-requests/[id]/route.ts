// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// PATCH - Update a support request (for INTERNAL_USER and ADMIN only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireInternalRole();
    const body = await request.json();
    const { id } = await params;

    const { status, assignedToId, priority, comments } = body;

    // Check if the support request exists
    const existingRequest = await db.supportRequest.findUnique({
      where: { id }
    });

    if (!existingRequest) {
      return NextResponse.json(
        { success: false, error: 'Support request not found' },
        { status: 404 }
      );
    }

    // Prepare update data
    const updateData: any = {};

    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (assignedToId !== undefined) updateData.assignedToId = assignedToId;
    if (comments !== undefined) updateData.comments = comments;

    const updatedRequest = await db.supportRequest.update({
      where: { id },
      data: updateData,
      include: {
        requestedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        assignedTo: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      request: updatedRequest
    });
  } catch (error: any) {
    console.error('Error updating support request:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to update support request'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}

// GET - Get a specific support request (for INTERNAL_USER and ADMIN only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireInternalRole();
    const { id } = await params;

    const supportRequest = await db.supportRequest.findUnique({
      where: { id },
      include: {
        requestedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        assignedTo: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!supportRequest) {
      return NextResponse.json(
        { success: false, error: 'Support request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      request: supportRequest
    });
  } catch (error: any) {
    console.error('Error fetching support request:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch support request'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
