// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// GET - Fetch all support requests (for INTERNAL_USER and ADMIN only)
export async function GET() {
  try {
    const user = await requireInternalRole();

    const requests = await db.supportRequest.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        priority: true,
        status: true,
        requestedById: true,
        assignedToId: true,
        createdAt: true,
        updatedAt: true,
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

    // Enhance requests with project stage information
    const enhancedRequests = await Promise.all(
      requests.map(async (request) => {
        let projectStage = null;
        let relatedRecordId = null;
        let relatedRecordType = null;
        let relatedRecordSubType = null;
        let relatedRecordTitle = null;

        // Extract record ID from title or description
        const recordMatch = (request.title + ' ' + request.description).match(
          /TW\/[A-Z]+\/\d+\/\d+/
        );
        if (recordMatch) {
          relatedRecordId = recordMatch[0];

          // Determine if it's a project or order based on the ID format
          if (recordMatch[0].includes('/PD/')) {
            relatedRecordType = 'PROJECT';
            // Fetch project status
            const project = await db.project.findFirst({
              where: { projectNumber: recordMatch[0] },
              select: { status: true, title: true }
            });
            if (project) {
              projectStage = project.status;
              relatedRecordTitle = project.title;
            }
          } else if (recordMatch[0].includes('/FP/')) {
            relatedRecordType = 'ORDER';
            // Fetch order status
            const order = await db.order.findFirst({
              where: { orderNumber: recordMatch[0] },
              select: { status: true, orderData: true }
            });
            if (order) {
              projectStage = order.status;
              const orderData = order.orderData as any;
              relatedRecordTitle =
                orderData?.partName ||
                orderData?.orderName ||
                'Manufacturing Order';
              relatedRecordSubType =
                orderData?.formType === 'ASSEMBLY' ? 'ASSEMBLY' : 'PART';
            }
          }
        }

        return {
          ...request,
          relatedRecordId,
          relatedRecordType,
          relatedRecordSubType,
          relatedRecordTitle,
          projectStage
        };
      })
    );

    return NextResponse.json({
      success: true,
      requests: enhancedRequests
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

    const { title, description, priority, category } = body;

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
