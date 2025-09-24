import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log('Orders API received:', body);

    if (!body || !body.userId) {
      console.log('No userId provided, using fallback');
      // For testing - use a fallback userId
      body.userId = 'test-user-id';
    }

    // Generate order number - TODO: Replace with your fiscal year logic
    const orderNumber = `TW/FP/${new Date().getFullYear().toString().slice(-2)}/${Date.now().toString().slice(-4)}`;

    // Create or find a default project for standalone orders
    let projectId = body.projectId;
    if (!projectId) {
      // Create a default project for this order
      const defaultProject = await db.project.create({
        data: {
          projectNumber: `TW/PD/25/${Date.now().toString().slice(-4)}`,
          title: body.orderName || 'Fab & Pro Order',
          description: `Project for ${body.orderName || 'order'}`,
          userId: body.userId,
          serviceType: 'FABRICATION_PROTOTYPING',
          status: 'SUBMITTED'
        }
      });
      projectId = defaultProject.id;
    }

    const order = await db.order.create({
      data: {
        orderNumber,
        projectId,
        userId: body.userId,
        createdById: body.userId, // For now, user creates their own orders
        serviceType: body.serviceType || 'FABRICATION_PROTOTYPING',
        status: body.status || 'SUBMITTED',
        // Store complete order data in orderData JSON field
        orderData: body.orderData || body
      },
      include: {
        project: {
          select: {
            title: true
          }
        }
      }
    });

    return NextResponse.json(order, { status: 201 });
  } catch (err: any) {
    console.error('API /api/orders failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
