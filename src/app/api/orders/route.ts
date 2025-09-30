import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();
    console.log('Orders API received:', body);

    // Generate order number - TODO: Replace with your fiscal year logic
    const orderNumber = `TW/FP/${new Date().getFullYear().toString().slice(-2)}/${Date.now().toString().slice(-4)}`;

    // Create or find a default project for standalone orders
    let projectId = body.projectId;
    if (!projectId) {
      // Create a default project for this order with initial status transition
      const defaultProject = await db.project.create({
        data: {
          projectNumber: `TW/PD/25/${Date.now().toString().slice(-4)}`,
          title: body.orderName || 'Fab & Pro Order',
          description: `Project for ${body.orderName || 'order'}`,
          userId: user.id, // Use authenticated user's ID
          serviceType: 'FABRICATION_PROTOTYPING',
          status: 'RFQ_SUBMITTED'
        }
      });

      // Create initial status transition record
      await db.statusTransition.create({
        data: {
          projectId: defaultProject.id,
          fromStatus: null,
          toStatus: 'RFQ_SUBMITTED',
          changedById: user.id,
          notes: 'Project created for order'
        }
      });

      projectId = defaultProject.id;
    }

    const order = await db.order.create({
      data: {
        orderNumber,
        projectId,
        userId: user.id, // Use authenticated user's ID
        createdById: user.id, // Use authenticated user's ID
        serviceType: body.serviceType || 'FABRICATION_PROTOTYPING',
        status: body.status || 'RFQ_SUBMITTED',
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
