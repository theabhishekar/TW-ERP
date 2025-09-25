import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// GET - Fetch all support requests (for INTERNAL_USER and ADMIN only)
export async function GET() {
  try {
    const user = await requireInternalRole();

    const requests = await db.supportRequest.findMany({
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({
      success: true,
      requests
    });
  } catch (error: any) {
    console.error('Error fetching support requests:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch support requests'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}

// POST - Create a new support request (for INTERNAL_USER and ADMIN only)
export async function POST(request: NextRequest) {
  try {
    const user = await requireInternalRole();
    const body = await request.json();

    const {
      title,
      description,
      priority,
      category,
      relatedRecordId,
      relatedRecordType,
      relatedRecordSubType,
      relatedRecordTitle
    } = body;

    if (!title || !description || !category) {
      return NextResponse.json(
        {
          success: false,
          error: 'Title, description, and category are required'
        },
        { status: 400 }
      );
    }

    const supportRequest = await db.supportRequest.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        category,
        status: 'OPEN',
        requestedById: user.id,
        relatedRecordId: relatedRecordId || null,
        relatedRecordType: relatedRecordType || null,
        relatedRecordSubType: relatedRecordSubType || null,
        relatedRecordTitle: relatedRecordTitle || null
      },
      include: {
        requestedBy: {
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
      request: supportRequest
    });
  } catch (error: any) {
    console.error('Error creating support request:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create support request'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
