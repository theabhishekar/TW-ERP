// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminRole } from '@/lib/auth';

export async function POST() {
  try {
    // Only allow admin users to run this migration
    const user = await requireAdminRole();

    // Find all projects that don't have a status transition for their current status
    const projectsWithoutInitialTransition = await db.project.findMany({
      where: {
        statusTransitions: {
          none: {}
        }
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        userId: true
      }
    });

    console.log(
      `Found ${projectsWithoutInitialTransition.length} projects without status transitions`
    );

    // Create initial status transitions for these projects
    const statusTransitionsToCreate = projectsWithoutInitialTransition.map(
      (project) => ({
        projectId: project.id,
        fromStatus: null,
        toStatus: project.status,
        changedById: project.userId, // Use the project owner as the one who "created" it
        notes: 'Initial status (backfilled)',
        createdAt: project.createdAt // Use the project's creation date
      })
    );

    if (statusTransitionsToCreate.length > 0) {
      await db.statusTransition.createMany({
        data: statusTransitionsToCreate
      });
    }

    return NextResponse.json({
      success: true,
      message: `Backfilled ${statusTransitionsToCreate.length} status transitions`,
      projects: projectsWithoutInitialTransition.length
    });
  } catch (error) {
    console.error('Failed to backfill status transitions:', error);
    return NextResponse.json(
      { error: 'Failed to backfill status transitions' },
      { status: 500 }
    );
  }
}
