// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// GET - Fetch all comments for a support request
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireInternalRole();
    const { id } = await params;

    const comments = await db.supportRequestComment.findMany({
      where: { supportRequestId: id },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    return NextResponse.json({
      success: true,
      comments
    });
  } catch (error: any) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch comments'
      },
      { status: 500 }
    );
  }
}

// POST - Add a new comment to a support request
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireInternalRole();
    const { id } = await params;
    const body = await request.json();
    const { message } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      );
    }

    // Check if the support request exists
    const supportRequest = await db.supportRequest.findUnique({
      where: { id }
    });

    if (!supportRequest) {
      return NextResponse.json(
        { success: false, error: 'Support request not found' },
        { status: 404 }
      );
    }

    const comment = await db.supportRequestComment.create({
      data: {
        supportRequestId: id,
        authorId: user.id,
        message: message.trim()
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      comment
    });
  } catch (error: any) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create comment'
      },
      { status: 500 }
    );
  }
}
