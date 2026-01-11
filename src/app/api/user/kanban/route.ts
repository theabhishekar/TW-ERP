// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { dashboardToKanbanStatus } from '@/lib/status-sync';
import { Task } from '@/features/kanban/utils/store';

// Map database status to frontend status for display
function mapDatabaseStatusToFrontend(dbStatus: string): string {
  const statusMap: Record<string, string> = {
    RFQ_SUBMITTED: 'RFQ Submitted',
    QUOTE_SUBMITTED: 'Quote Submitted',
    PAYMENT_PENDING: 'Payment Pending',
    FABRICATION: 'Fabrication',
    COMPLETE: 'Complete',
    CLOSED: 'Closed'
  };
  return statusMap[dbStatus] || dbStatus;
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Fetching kanban data for user:', user.id);

    // Fetch user's projects from Project schema table
    const projects = await db.project.findMany({
      where: {
        userId: user.id
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            crmIntake: {
              select: {
                organizationName: true,
                userType: true,
                phone: true
              }
            }
          }
        },
        crmIntake: {
          select: {
            organizationName: true,
            userType: true,
            projectDescription: true
          }
        },
        statusTransitions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            changedBy: {
              select: { firstName: true, lastName: true }
            }
          }
        }
      }
    });

    console.log(`Found ${projects.length} projects for user ${user.id}`);

    // Fetch user's Fab & MFG orders
    const orders = await db.order.findMany({
      where: {
        userId: user.id
      },
      orderBy: { createdAt: 'desc' },
      include: {
        project: {
          select: {
            title: true,
            serviceType: true,
            projectNumber: true
          }
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            crmIntake: {
              select: {
                organizationName: true,
                userType: true,
                phone: true
              }
            }
          }
        }
      }
    });

    console.log(`Found ${orders.length} orders for user ${user.id}`);

    // Convert projects to kanban tasks
    const projectTasks = projects.map((project: any) => {
      const dashboardStatus = mapDatabaseStatusToFrontend(project.status);
      const kanbanStatus = dashboardToKanbanStatus(dashboardStatus as any);
      const latestStatusChange = project.statusTransitions[0];

      return {
        id: `project-${project.id}`,
        title: project.title || 'Untitled Project',
        description: `${project.user.firstName} ${project.user.lastName} - ${project.projectNumber}`,
        status: kanbanStatus,
        category: 'PD' as const,
        projectId: project.id,
        customerName: `${project.user.firstName} ${project.user.lastName}`,
        customerEmail: project.user.email,
        organizationName:
          project.user.crmIntake?.organizationName ||
          project.crmIntake?.organizationName ||
          '',
        userType:
          project.user.crmIntake?.userType || project.crmIntake?.userType || '',
        phone: project.user.crmIntake?.phone || '',
        projectDescription:
          project.crmIntake?.projectDescription || project.description,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
        recordType: 'project',
        serviceType: project.serviceType,
        rawStatus: project.status,
        lastStatusChangeBy: latestStatusChange
          ? `${latestStatusChange.changedBy.firstName} ${latestStatusChange.changedBy.lastName}`
          : null,
        lastStatusChangeAt: latestStatusChange?.createdAt.toISOString() || null,
        formData: project.formData
      };
    });

    console.log(`Converted ${projectTasks.length} projects to kanban tasks`);

    // Convert orders to kanban tasks
    const orderTasks = orders.map((order: any) => {
      const orderData = order.orderData as any;
      const dashboardStatus = mapDatabaseStatusToFrontend(order.status);
      const kanbanStatus = dashboardToKanbanStatus(dashboardStatus as any);

      return {
        id: `order-${order.id}`,
        title: orderData?.orderName || order.project?.title || 'Order',
        description: `${order.user.firstName} ${order.user.lastName} - ${order.orderNumber}`,
        status: kanbanStatus,
        category: 'FAB_PRO' as const,
        projectId: order.id,
        orderNumber: order.orderNumber,
        customerName: `${order.user.firstName} ${order.user.lastName}`,
        customerEmail: order.user.email,
        organizationName: order.user.crmIntake?.organizationName || '',
        userType: order.user.crmIntake?.userType || '',
        phone: order.user.crmIntake?.phone || '',
        projectTitle: order.project?.title || '',
        projectNumber: order.project?.projectNumber || '',
        totalAmount: order.totalAmount ? Number(order.totalAmount) : null,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        recordType: 'order',
        serviceType: order.serviceType,
        rawStatus: order.status,
        orderData: orderData
      };
    });

    console.log(`Converted ${orderTasks.length} orders to kanban tasks`);

    const allTasks = [...projectTasks, ...orderTasks];
    console.log(`Total tasks for user kanban: ${allTasks.length}`);

    // Calculate counts by category
    const pdCount = allTasks.filter((task: any) => task.category === 'PD').length;
    const fabProCount = allTasks.filter(
      (task) => task.category === 'FAB_PRO'
    ).length;

    console.log(`PD tasks: ${pdCount}, FAB&PRO tasks: ${fabProCount}`);

    return NextResponse.json({
      tasks: allTasks,
      pdCount: pdCount,
      fabProCount: fabProCount,
      totalCount: allTasks.length,
      projectsCount: projectTasks.length,
      ordersCount: orderTasks.length
    });
  } catch (error) {
    console.error('Error fetching user kanban data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch kanban data' },
      { status: 500 }
    );
  }
}
