import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  console.log('🔄 Order status update API called for ID:', id);

  try {
    console.log('🔐 Checking user authentication...');
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();
    console.log('✅ User authenticated:', user.id, user.role);

    // Only allow ADMIN or MANAGER to update status
    if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
      return NextResponse.json(
        {
          error:
            'Unauthorized. Only admins and managers can update order status.'
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { status, notes } = body;

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    // Valid status values
    const validStatuses = [
      'RFQ_SUBMITTED',
      'QUOTE_SUBMITTED',
      'PAYMENT_PENDING',
      'FABRICATION',
      'COMPLETE',
      'CLOSED'
    ];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      );
    }

    // Get current order to track the from status
    const currentOrder = await db.order.findUnique({
      where: { id }
    });

    if (!currentOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Update order status
    const updatedOrder = await db.order.update({
      where: { id },
      data: { status }
    });

    return NextResponse.json(updatedOrder);
  } catch (err: any) {
    console.error('API /api/orders/[id]/status failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
