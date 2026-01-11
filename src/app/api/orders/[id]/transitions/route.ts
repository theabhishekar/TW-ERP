// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    // Get order with status transitions
    const order = await db.order.findUnique({
      where: { id },
      include: {
        project: {
          include: {
            statusTransitions: {
              include: {
                changedBy: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true
                  }
                }
              },
              orderBy: {
                createdAt: 'asc'
              }
            }
          }
        }
      }
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Check if user has access to this order
    if (
      order.userId !== user.id &&
      user.role !== 'ADMIN' &&
      user.role !== 'MANAGER'
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Return the project's status transitions since orders follow the same lifecycle
    return NextResponse.json(order.project.statusTransitions);
  } catch (err: any) {
    console.error('API /api/orders/[id]/transitions failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
