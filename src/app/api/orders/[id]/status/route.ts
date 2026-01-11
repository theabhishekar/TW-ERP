// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    // Only allow ADMIN or MANAGER to update status
    if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
      return NextResponse.json(
        {
          error:
            'Unauthorized. Only admins and managers can update order status.'
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { status, notes } = body;

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    // Valid status values
    const validStatuses = [
      'RFQ_SUBMITTED',
      'QUOTE_SUBMITTED',
      'PAYMENT_PENDING',
      'FABRICATION',
      'COMPLETE',
      'CLOSED'
    ];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      );
    }

    // Get current order and its project to track the from status
    const currentOrder = await db.order.findUnique({
      where: { id },
      include: { project: true }
    });

    if (!currentOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Create status transitions for all intermediate stages
    const PROJECT_STAGES = [
      'RFQ_SUBMITTED',
      'QUOTE_SUBMITTED',
      'PAYMENT_PENDING',
      'FABRICATION',
      'COMPLETE',
      'CLOSED'
    ] as const;

    const currentStatusIndex = PROJECT_STAGES.indexOf(currentOrder.status);
    const newStatusIndex = PROJECT_STAGES.indexOf(status);

    // Update order status and create all necessary status transition records
    await db.$transaction(async (tx) => {
      // Update the order status
      await tx.order.update({
        where: { id },
        data: { status }
      });

      // Also update the associated project status
      await tx.project.update({
        where: { id: currentOrder.projectId },
        data: { status }
      });

      // If moving forward, create transitions for all intermediate stages
      if (newStatusIndex > currentStatusIndex) {
        const transitionsToCreate = [];

        for (let i = currentStatusIndex + 1; i <= newStatusIndex; i++) {
          const stageStatus = PROJECT_STAGES[i] as any;

          // Check if transition already exists
          const existingTransition = await tx.statusTransition.findFirst({
            where: {
              projectId: currentOrder.projectId,
              toStatus: stageStatus
            }
          });

          if (!existingTransition) {
            transitionsToCreate.push({
              projectId: currentOrder.projectId,
              fromStatus:
                i === currentStatusIndex + 1
                  ? currentOrder.status
                  : (PROJECT_STAGES[i - 1] as any),
              toStatus: stageStatus,
              changedById: user.id,
              notes: i === newStatusIndex ? notes || null : 'Status progression'
            });
          }
        }

        // Create all transitions
        if (transitionsToCreate.length > 0) {
          await tx.statusTransition.createMany({
            data: transitionsToCreate
          });
        }
      } else {
        // If moving backward or to same status, just create one transition
        await tx.statusTransition.create({
          data: {
            projectId: currentOrder.projectId,
            fromStatus: currentOrder.status,
            toStatus: status,
            changedById: user.id,
            notes: notes || null
          }
        });
      }
    });

    // Get the updated order to return
    const updatedOrder = await db.order.findUnique({
      where: { id }
    });

    return NextResponse.json(updatedOrder);
  } catch (err: any) {
    console.error('API /api/orders/[id]/status failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
