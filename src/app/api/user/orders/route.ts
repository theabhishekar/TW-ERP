import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();

    let userId = user?.id;
    if (!userId) {
      console.log('No authenticated user, using fallback for testing');
      userId = 'test-user-id';
    }

    const orders = await db.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        project: {
          select: {
            title: true
          }
        },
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

    // Transform database orders to FabProOrder format
    const fabProOrders = orders.map((order) => {
      const orderData = order.orderData as any;
      return {
        id: order.id,
        orderId: order.orderNumber,
        orderName: orderData?.orderName || order.project?.title || 'Order',
        customerName: order.user
          ? `${order.user.firstName} ${order.user.lastName}`
          : 'Test User',
        startDate: order.createdAt.toISOString().split('T')[0],
        dueDate: orderData?.dueDate || '',
        createdAt: order.createdAt.toISOString(),
        status: order.status.replace('_', ' '),
        quantity: orderData?.quantity || '',
        materialType: orderData?.materialType || '',
        processFlow: orderData?.processFlow || ''
      };
    });

    return NextResponse.json({ orders: fabProOrders });
  } catch (error) {
    console.error('Get user orders error:', error);
    return NextResponse.json(
      { error: 'Failed to get orders' },
      { status: 500 }
    );
  }
}
