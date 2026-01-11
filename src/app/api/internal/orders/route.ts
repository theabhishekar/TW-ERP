// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// Function to generate order number
async function generateOrderNumber(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const fiscalYear =
    currentYear >= 2025
      ? `${(currentYear % 100).toString().padStart(2, '0')}-${((currentYear + 1) % 100).toString().padStart(2, '0')}`
      : '25-26';

  // Get or create fiscal year record
  let fiscal = await db.fiscalYear.findUnique({ where: { year: fiscalYear } });
  if (!fiscal) {
    const startDate = new Date(currentYear, 3, 1); // April 1st
    const endDate = new Date(currentYear + 1, 2, 31); // March 31st
    fiscal = await db.fiscalYear.create({
      data: {
        year: fiscalYear,
        startDate,
        endDate,
        currentOrderSeq: 0
      }
    });
  }

  // Increment sequence
  fiscal = await db.fiscalYear.update({
    where: { id: fiscal.id },
    data: { currentOrderSeq: { increment: 1 } }
  });

  return `TW/${fiscalYear}/#${fiscal.currentOrderSeq.toString().padStart(4, '0')}`;
}

// POST - Create an order on behalf of another user (for INTERNAL_USER and ADMIN only)
export async function POST(request: NextRequest) {
  try {
    const internalUser = await requireInternalRole();
    const body = await request.json();

    const {
      userId, // The user this order is for
      orderName,
      startDate,
      dueDate,
      serviceType,
      orderData,
      submittedByInternal,
      ...restData // Any other form data
    } = body;

    if (!userId || !orderName) {
      return NextResponse.json(
        {
          success: false,
          error: 'User ID and order name are required'
        },
        { status: 400 }
      );
    }

    // Verify the target user exists and is a CLIENT
    const targetUser = await db.user.findUnique({
      where: { id: userId }
    });

    if (!targetUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'Target user not found'
        },
        { status: 404 }
      );
    }

    if (targetUser.role !== 'CLIENT') {
      return NextResponse.json(
        {
          success: false,
          error: 'Can only create orders for CLIENT users'
        },
        { status: 400 }
      );
    }

    // First, create a project for this order
    const projectNumber = await generateProjectNumber();
    const project = await db.project.create({
      data: {
        projectNumber,
        userId,
        serviceType: serviceType || 'FABRICATION_PROTOTYPING',
        title: orderName,
        description: `Project created for internal order: ${orderName}`,
        status: 'RFQ_SUBMITTED',
        formData: {
          ...orderData,
          ...restData,
          submittedByInternal: true,
          submittedByInternalUserId: internalUser.id,
          submittedByInternalUserName: `${internalUser.firstName} ${internalUser.lastName}`,
          submittedAt: new Date().toISOString()
        }
      }
    });

    // Create initial status transition record
    await db.statusTransition.create({
      data: {
        projectId: project.id,
        fromStatus: null,
        toStatus: 'RFQ_SUBMITTED',
        changedById: internalUser.id,
        notes: 'Project created for internal order'
      }
    });

    // Generate order number
    const orderNumber = await generateOrderNumber();

    // Create the order
    const order = await db.order.create({
      data: {
        orderNumber,
        projectId: project.id,
        userId,
        createdById: internalUser.id, // Internal user who created this order
        serviceType: serviceType || 'FABRICATION_PROTOTYPING',
        status: 'RFQ_SUBMITTED',
        // Store complete order data with internal submission info
        orderData: {
          ...orderData,
          ...restData,
          orderName,
          submittedByInternal: true,
          submittedByInternalUserId: internalUser.id,
          submittedByInternalUserName: `${internalUser.firstName} ${internalUser.lastName}`,
          submittedAt: new Date().toISOString()
        }
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        project: {
          select: {
            id: true,
            projectNumber: true,
            title: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      order,
      project
    });
  } catch (error: any) {
    console.error('Error creating order for user:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create order'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}

// Function to generate project number
async function generateProjectNumber(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const fiscalYear =
    currentYear >= 2025
      ? `${(currentYear % 100).toString().padStart(2, '0')}-${((currentYear + 1) % 100).toString().padStart(2, '0')}`
      : '25-26';

  // Get or create fiscal year record
  let fiscal = await db.fiscalYear.findUnique({ where: { year: fiscalYear } });
  if (!fiscal) {
    const startDate = new Date(currentYear, 3, 1); // April 1st
    const endDate = new Date(currentYear + 1, 2, 31); // March 31st
    fiscal = await db.fiscalYear.create({
      data: {
        year: fiscalYear,
        startDate,
        endDate,
        currentProjSeq: 0
      }
    });
  }

  // Increment sequence
  fiscal = await db.fiscalYear.update({
    where: { id: fiscal.id },
    data: { currentProjSeq: { increment: 1 } }
  });

  return `TW/${fiscalYear}/PROJ/#${fiscal.currentProjSeq.toString().padStart(4, '0')}`;
}
