// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    // Get project with status transitions
    const project = await db.project.findUnique({
      where: { id },
      include: {
        statusTransitions: {
          include: {
            changedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true
              }
            }
          },
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Check if user has access to this project
    if (
      project.userId !== user.id &&
      user.role !== 'ADMIN' &&
      user.role !== 'MANAGER'
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return NextResponse.json(project.statusTransitions);
  } catch (err: any) {
    console.error('API /api/projects/[id]/transitions failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
