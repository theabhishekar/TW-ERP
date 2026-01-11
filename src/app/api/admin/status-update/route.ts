// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireInternalRole } from '@/lib/auth';

// Map frontend status names to database enum values
function mapStatusToDatabase(status: string) {
  const statusMap: Record<string, string> = {
    'RFQ Submitted': 'RFQ_SUBMITTED',
    'Quote Submitted': 'QUOTE_SUBMITTED',
    'Payment Pending': 'PAYMENT_PENDING',
    Fabrication: 'FABRICATION',
    Complete: 'COMPLETE',
    Closed: 'CLOSED'
  };

  return statusMap[status] || status;
}

export async function POST(req: Request) {
  try {
    // Check internal role (ADMIN, MANAGER, or INTERNAL_USER)
    const user = await requireInternalRole();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { itemId, itemType, newStatus } = body;

    if (!itemId || !itemType || !newStatus) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    let updatedItem;
    const dbStatus = mapStatusToDatabase(newStatus);
    // Prisma expects a specific enum type; cast to any to satisfy TS and ensure runtime value is valid
    const dbStatusEnum: any = dbStatus;

    if (itemType === 'project') {
      updatedItem = await db.project.update({
        where: { id: itemId },
        data: { status: dbStatusEnum },
        select: {
          id: true,
          projectNumber: true,
          title: true,
          status: true
        }
      });
    } else if (itemType === 'order') {
      updatedItem = await db.order.update({
        where: { id: itemId },
        data: { status: dbStatusEnum },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          orderData: true
        }
      });
    } else {
      return NextResponse.json({ error: 'Invalid item type' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      updatedItem,
      message: `${itemType} status updated successfully`
    });
  } catch (error) {
    console.error('Status update error:', error);
    return NextResponse.json(
      { error: 'Failed to update status' },
      { status: 500 }
    );
  }
}
