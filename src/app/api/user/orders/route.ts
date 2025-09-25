import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

// Map database enum values to frontend status names
function mapDatabaseStatusToFrontend(status: string) {
  const statusMap: Record<string, string> = {
    DRAFT: 'RFQ Submitted',
    SUBMITTED: 'RFQ Submitted',
    IN_REVIEW: 'Quote Submitted',
    APPROVED: 'Payment Pending',
    IN_PROGRESS: 'Fabrication',
    COMPLETED: 'Complete',
    CANCELLED: 'Closed'
  };

  return statusMap[status] || status;
}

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
      console.log('Order ID:', order.orderNumber, 'Raw orderData:', orderData);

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
        status: mapDatabaseStatusToFrontend(order.status),
        quantity: orderData?.quantity || '',
        materialType: orderData?.materialType || '',
        processFlow: orderData?.processFlow || '',
        // Include all form data from orderData JSON field
        ...orderData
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
