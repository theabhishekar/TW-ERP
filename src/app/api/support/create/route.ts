// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get('session')?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const session = await verifySession(sessionToken);
    if (!session) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, relatedTo, projectId, orderId, priority } =
      body;

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    // Get project/order details to include in the request
    let enhancedTitle = title;
    let enhancedDescription = description;

    if (relatedTo === 'project' && projectId) {
      const project = await db.project.findUnique({
        where: { id: projectId },
        select: { title: true, projectNumber: true }
      });
      if (project) {
        enhancedTitle = `Support for Project: ${project.title}`;
        enhancedDescription = `${description}\n\n---\nProject: ${project.title} (${project.projectNumber})`;
      }
    } else if (relatedTo === 'order' && orderId) {
      const order = await db.order.findUnique({
        where: { id: orderId },
        select: { orderNumber: true, project: { select: { title: true } } }
      });
      if (order) {
        enhancedTitle = `Support for Order: ${order.project.title}`;
        enhancedDescription = `${description}\n\n---\nOrder: ${order.project.title} (${order.orderNumber})`;
      }
    }

    // Create the support request in the database
    const supportRequest = await db.supportRequest.create({
      data: {
        title: enhancedTitle,
        description: enhancedDescription,
        priority: priority || 'MEDIUM',
        status: 'OPEN',
        category: relatedTo || 'general',
        requestedById: session.userId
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
      ticket: supportRequest,
      message: 'Support request created successfully'
    });
  } catch (error) {
    console.error('Error creating support request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
