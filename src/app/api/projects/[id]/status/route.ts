import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  console.log('🔄 Project status update API called for ID:', id);

  try {
    console.log('🔐 Checking user authentication...');
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();
    console.log('✅ User authenticated:', user.id, user.role);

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

    console.log('📥 Parsing request body...');
    const body = await req.json();
    const { status, notes } = body;
    console.log('📝 Request data:', { status, notes, projectId: id });

    if (!status) {
      console.log('❌ No status provided');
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
      console.log('❌ Invalid status value:', status, 'Valid:', validStatuses);
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      );
    }

    console.log('🔍 Finding project in database...');
    // Get current project to track the from status
    const currentProject = await db.project.findUnique({
      where: { id }
    });
    console.log('📊 Current project:', currentProject ? 'found' : 'not found');

    if (!currentProject) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Update project status and create status transition record
    const [updatedProject] = await db.$transaction([
      db.project.update({
        where: { id },
        data: { status }
      }),
      db.statusTransition.create({
        data: {
          projectId: id,
          fromStatus: currentProject.status,
          toStatus: status,
          changedById: user.id,
          notes: notes || null
        }
      })
    ]);

    return NextResponse.json(updatedProject);
  } catch (err: any) {
    console.error('API /api/projects/[id]/status failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
