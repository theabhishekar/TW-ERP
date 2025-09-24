import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const projects = await db.project.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            crmIntake: {
              select: {
                organizationName: true
              }
            }
          }
        }
      }
    });

    // Transform database projects to PDProject format
    const pdProjects = projects.map((project) => {
      const formData = project.formData as any;
      return {
        id: project.id,
        projectId: project.projectNumber,
        projectName: project.title,
        customerName: `${project.user.firstName} ${project.user.lastName}`,
        startDate: project.createdAt.toISOString().split('T')[0],
        dueDate: formData?.dueDate || '',
        createdAt: project.createdAt.toISOString(),
        status: project.status.replace('_', ' '),
        briefOverview: project.description,
        applicationUseCase: formData?.applicationUseCase || '',
        projectDuration: formData?.projectDuration || '',
        organizationName:
          project.user.crmIntake?.organizationName ||
          formData?.organizationName ||
          '',
        description: project.description,
        requirements: '',
        budget: 0,
        timeline: '',
        serviceType: project.serviceType,
        updatedAt: project.updatedAt.toISOString()
      };
    });

    return NextResponse.json({ projects: pdProjects });
  } catch (error) {
    console.error('Get user projects error:', error);
    return NextResponse.json(
      { error: 'Failed to get projects' },
      { status: 500 }
    );
  }
}
