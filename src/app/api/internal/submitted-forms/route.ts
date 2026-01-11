// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// GET - Fetch submitted forms by internal users (for INTERNAL_USER and ADMIN only)
export async function GET(request: NextRequest) {
  try {
    const user = await requireInternalRole();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    let whereClause: any = {};

    // If userId is provided, filter by that user
    if (userId) {
      whereClause.userId = userId;
    }

    // Fetch projects submitted by internal users
    const projects = await db.project.findMany({
      where: {
        ...whereClause,
        formData: {
          path: ['submittedByInternal'],
          equals: true
        }
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    });

    // Fetch orders submitted by internal users
    const orders = await db.order.findMany({
      where: {
        ...whereClause,
        orderData: {
          path: ['submittedByInternal'],
          equals: true
        }
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        project: {
          select: {
            projectNumber: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    });

    // Transform projects to unified format
    const projectForms = projects.map((project: any) => ({
      id: project.id,
      title: project.title,
      type: 'PROJECT' as const,
      serviceType: project.serviceType,
      status: project.status,
      submittedAt: project.createdAt.toISOString(),
      submittedByInternalUserName:
        (project.formData as any)?.submittedByInternalUserName ||
        'Internal User',
      user: project.user,
      projectNumber: project.projectNumber
    }));

    // Transform orders to unified format
    const orderForms = orders.map((order: any) => ({
      id: order.id,
      title: (order.orderData as any)?.orderName || 'FAB & MFG Order',
      type: 'ORDER' as const,
      serviceType: order.serviceType,
      status: order.status,
      submittedAt: order.createdAt.toISOString(),
      submittedByInternalUserName:
        (order.orderData as any)?.submittedByInternalUserName ||
        'Internal User',
      user: order.user,
      orderNumber: order.orderNumber,
      projectNumber: order.project?.projectNumber
    }));

    // Combine and sort by date
    const allForms = [...projectForms, ...orderForms].sort(
      (a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );

    return NextResponse.json({
      success: true,
      forms: allForms
    });
  } catch (error: any) {
    console.error('Error fetching submitted forms:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch submitted forms'
      },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}
