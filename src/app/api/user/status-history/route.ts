// @ts-nocheck
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all projects for the user
    const projects = await db.project.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        title: true,
        projectNumber: true,
        status: true,
        serviceType: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    // Get all orders for the user
    const orders = await db.order.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        serviceType: true,
        createdAt: true,
        project: {
          select: {
            title: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({
      projects: projects.map((project: any) => ({
        ...project,
        type: 'project'
      })),
      orders: orders.map((order: any) => ({
        ...order,
        type: 'order'
      }))
    });
  } catch (error) {
    console.error('Failed to fetch user projects and orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}
