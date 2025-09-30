import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();

    const projectNumber = `TW/PD/${new Date().getFullYear().toString().slice(-2)}/${Date.now().toString().slice(-4)}`;

    // Create project and initial status transition in a transaction
    const [project] = await db.$transaction([
      db.project.create({
        data: {
          projectNumber,
          userId: user.id, // Use authenticated user's ID
          title: body.projectName || body.projectTitle || 'Untitled Project',
          description: body.briefOverview || body.description || '',
          status: body.status || 'RFQ_SUBMITTED',
          serviceType: body.serviceType || 'PRODUCT_DEVELOPMENT',
          formData: body
        }
      })
    ]);

    // Create initial status transition record
    await db.statusTransition.create({
      data: {
        projectId: project.id,
        fromStatus: null,
        toStatus: project.status,
        changedById: user.id,
        notes: 'Project created'
      }
    });

    return NextResponse.json(project, { status: 201 });
  } catch (err: any) {
    console.error('API /api/projects failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
