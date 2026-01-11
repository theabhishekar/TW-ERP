// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET - Fetch submissions made by the current internal user
export async function GET() {
  try {
    const internalUser = await requireInternalRole();

    // Fetch projects created by this internal user
    const projects = await db.project.findMany({
      where: {
        formData: {
          path: ['submittedByInternalUserId'],
          equals: internalUser.id
        }
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Fetch orders created by this internal user
    const orders = await db.order.findMany({
      where: {
        createdById: internalUser.id
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        project: {
          select: {
            id: true,
            projectNumber: true,
            title: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Create a Set to track which projects already have orders
    const projectsWithOrders = new Set(orders.map((order: any) => order.projectId));

    // Combine and format the submissions, avoiding duplicates
    const submissions = [
      // Only include projects that DON'T have associated orders (standalone PD projects)
      ...projects
        .filter((project: any) => !projectsWithOrders.has(project.id))
        .map((project: any) => ({
          id: project.id,
          type: 'PROJECT',
          number: project.projectNumber,
          title: project.title,
          serviceType: project.serviceType,
          status: project.status,
          clientUser: project.user,
          createdAt: project.createdAt,
          formData: project.formData
        })),
      // Include all orders (which represent FAB & MFG submissions)
      ...orders.map((order: any) => ({
        id: order.id,
        type: 'ORDER',
        number: order.orderNumber,
        title: order.project?.title || 'Order',
        serviceType: order.serviceType,
        status: order.status,
        clientUser: order.user,
        createdAt: order.createdAt,
        formData: order.orderData,
        projectInfo: order.project
      }))
    ].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      success: true,
      submissions,
      stats: {
        totalSubmissions: submissions.length,
        projects: projects.length,
        orders: orders.length
      }
    });
  } catch (error: any) {
    console.error('Error fetching internal user submissions:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch submissions'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
