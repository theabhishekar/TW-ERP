// @ts-nocheck
import { NextResponse } from 'next/server';
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';

function mapDatabaseStatusToFrontend(status: string) {
  const statusMap: Record<string, string> = {
    RFQ_SUBMITTED: 'RFQ Submitted',
    QUOTE_SUBMITTED: 'Quote Submitted',
    PAYMENT_PENDING: 'Payment Pending',
    FABRICATION: 'Fabrication',
    COMPLETE: 'Complete',
    CLOSED: 'Closed'
  };
  return statusMap[status] || status;
}

export async function GET() {
  try {
    await requireInternalRole();

    const projects = await db.project.findMany({
      where: {
        serviceType: 'PRODUCT_DEVELOPMENT'
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            clientId: true,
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

    const pdProjects = projects.map((project: any) => {
      const formData = project.formData as any;
      return {
        id: project.id,
        projectId: project.projectNumber,
        projectName: project.title,
        customerName: `${project.user.firstName} ${project.user.lastName}`,
        clientId: project.user.clientId,
        startDate: project.createdAt.toISOString().split('T')[0],
        dueDate: formData?.dueDate || '',
        createdAt: project.createdAt.toISOString(),
        status: mapDatabaseStatusToFrontend(project.status),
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
        updatedAt: project.updatedAt.toISOString(),
        ...formData
      };
    });

    return NextResponse.json({ projects: pdProjects });
  } catch (error) {
    console.error('Get client projects error:', error);
    return NextResponse.json(
      { error: 'Failed to get projects' },
      { status: 500 }
    );
  }
}
