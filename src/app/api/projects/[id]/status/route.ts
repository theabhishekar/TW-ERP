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
            'Unauthorized. Only admins and managers can update project status.'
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

    // Get current project to track the from status
    const currentProject = await db.project.findUnique({
      where: { id }
    });

    if (!currentProject) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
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

    const currentStatusIndex = PROJECT_STAGES.indexOf(currentProject.status);
    const newStatusIndex = PROJECT_STAGES.indexOf(status);

    // Update project status and create all necessary status transition records
    await db.$transaction(async (tx) => {
      // Update the project status
      await tx.project.update({
        where: { id },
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
              projectId: id,
              toStatus: stageStatus
            }
          });

          if (!existingTransition) {
            transitionsToCreate.push({
              projectId: id,
              fromStatus:
                i === currentStatusIndex + 1
                  ? currentProject.status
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
            projectId: id,
            fromStatus: currentProject.status,
            toStatus: status,
            changedById: user.id,
            notes: notes || null
          }
        });
      }
    });

    // Get the updated project to return
    const updatedProject = await db.project.findUnique({
      where: { id }
    });

    return NextResponse.json(updatedProject);
  } catch (err: any) {
    console.error('API /api/projects/[id]/status failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
