// @ts-nocheck
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';
import {
  generateOrderNumber,
  generateProjectNumber,
  getCurrentFiscalYear
} from '@/lib/utils/order-number';

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();
    console.log('Orders API received:', body);

    // Get or create fiscal year and increment order sequence
    const fiscalYear = getCurrentFiscalYear();
    const fiscalYearRecord = await db.fiscalYear.upsert({
      where: { year: fiscalYear },
      update: {
        currentOrderSeq: { increment: 1 }
      },
      create: {
        year: fiscalYear,
        startDate: new Date(`20${fiscalYear.split('-')[0]}-04-01`),
        endDate: new Date(`20${fiscalYear.split('-')[1]}-03-31`),
        currentOrderSeq: 1
      }
    });

    const orderNumber = generateOrderNumber(fiscalYearRecord.currentOrderSeq);

    // Create or find a default project for standalone orders
    let projectId = body.projectId;
    if (!projectId) {
      // Create a default project for this order with initial status transition
      // Get project sequence for default project
      const projectFiscalYearRecord = await db.fiscalYear.upsert({
        where: { year: fiscalYear },
        update: {
          currentProjSeq: { increment: 1 }
        },
        create: {
          year: fiscalYear,
          startDate: new Date(`20${fiscalYear.split('-')[0]}-04-01`),
          endDate: new Date(`20${fiscalYear.split('-')[1]}-03-31`),
          currentProjSeq: 1
        }
      });

      const defaultProject = await db.project.create({
        data: {
          projectNumber: generateProjectNumber(
            projectFiscalYearRecord.currentProjSeq
          ),
          title: body.orderName || 'Fab & MFG Order',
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
