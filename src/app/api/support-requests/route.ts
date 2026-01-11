// @ts-nocheck
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// POST - Create a new support request (for all authenticated users)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, description, priority, category, relatedId, relatedType } =
      body;

    if (!title || !description) {
      return NextResponse.json(
        { success: false, error: 'Title and description are required' },
        { status: 400 }
      );
    }

    // Generate title based on related project/order if not provided explicitly
    let supportTitle = title;
    if (relatedId && relatedType && (!title || !title.trim())) {
      if (relatedType === 'project') {
        // Try to find project details
        const project = await db.project.findUnique({
          where: { id: relatedId }
        });
        supportTitle = project
          ? `Support for Project: ${project.title}`
          : 'Project Support Request';
      } else if (relatedType === 'order') {
        // Try to find order details
        const order = await db.order.findUnique({
          where: { id: relatedId }
        });
        supportTitle = order
          ? `Support for Order: ${order.orderNumber}`
          : 'Order Support Request';
      }
    }

    // Enhance description with related record info if available
    const enhancedDescription =
      relatedId && relatedType
        ? `${description}\n\n---\nRelated ${relatedType}: ${relatedId}`
        : description;

    const supportRequest = await db.supportRequest.create({
      data: {
        title: supportTitle,
        description: enhancedDescription,
        priority: priority || 'MEDIUM',
        category:
          category ||
          (relatedType === 'project' ? 'Project Support' : 'Order Support'),
        status: 'OPEN',
        requestedById: user.id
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
      request: supportRequest,
      message: 'Support request submitted successfully'
    });
  } catch (error: any) {
    console.error('Error creating support request:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create support request'
      },
      { status: 500 }
    );
  }
}
