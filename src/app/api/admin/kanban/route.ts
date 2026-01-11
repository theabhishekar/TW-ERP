// @ts-nocheck
import { NextResponse } from 'next/server';
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { dashboardToKanbanStatus } from '@/lib/status-sync';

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

    console.log('Fetching projects and orders for admin kanban...');

    // Fetch ALL projects from Project schema table (both PD and Fabrication)
    const projects = await db.project.findMany({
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

    console.log(`Found ${projects.length} projects in database`);

    // Fetch all Fab & MFG orders
    const orders = await db.order.findMany({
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

    console.log(`Found ${orders.length} orders in database`);

    // Convert projects to kanban tasks with detailed Project schema data
    const projectTasks = projects.map((project: any) => {
      const dashboardStatus = mapDatabaseStatusToFrontend(project.status);
      const kanbanStatus = dashboardToKanbanStatus(dashboardStatus as any);

      // Determine category based on service type
      const category =
        project.serviceType === 'PRODUCT_DEVELOPMENT' ? 'PD' : 'FAB_PRO';
      const prefix =
        project.serviceType === 'PRODUCT_DEVELOPMENT' ? 'pd' : 'fab-proj';

      // Get latest status change info
      const latestStatusChange = project.statusTransitions?.[0];

      return {
        id: `${prefix}-${project.id}`,
        title: project.title,
        description: `${project.user.firstName} ${project.user.lastName} - ${project.projectNumber}`,
        status: kanbanStatus,
        category: category as 'PD' | 'FAB_PRO',
        projectId: project.id,
        projectNumber: project.projectNumber,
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

    // Convert orders to kanban tasks with detailed information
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
    console.log(`Total tasks for kanban: ${allTasks.length}`);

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
    console.error('Get kanban tasks error:', error);

    // Log more specific error details
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }

    return NextResponse.json(
      {
        error: 'Failed to get kanban tasks',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Update task status
export async function PATCH(request: Request) {
  try {
    await requireInternalRole();

    const { projectId, newStatus, category, recordType } = await request.json();

    if (!projectId || !newStatus) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Convert kanban status back to database status
    const dbStatus = newStatus.toUpperCase().replace(' ', '_');

    // Determine if this is a project or order based on recordType or try both
    if (recordType === 'order' || (!recordType && category === 'FAB_PRO')) {
      // Try to update as order first
      try {
        await db.order.update({
          where: { id: projectId },
          data: { status: dbStatus as any }
        });
      } catch (orderError) {
        // If order update fails, try as project
        await db.project.update({
          where: { id: projectId },
          data: { status: dbStatus as any }
        });
      }
    } else {
      // Update as project (PD or FAB_PRO project)
      await db.project.update({
        where: { id: projectId },
        data: { status: dbStatus as any }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update kanban task status error:', error);
    return NextResponse.json(
      { error: 'Failed to update status' },
      { status: 500 }
    );
  }
}
