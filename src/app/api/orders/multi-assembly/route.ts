import { requireActiveUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();
    console.log('Multi-assembly orders API received:', body);

    const { orderName, components } = body;

    if (
      !orderName ||
      !components ||
      !Array.isArray(components) ||
      components.length === 0
    ) {
      return NextResponse.json(
        { error: 'Order name and components array are required' },
        { status: 400 }
      );
    }

    // Generate order number
    const orderNumber = `TW/FP/${new Date().getFullYear().toString().slice(-2)}/${Date.now().toString().slice(-4)}`;

    // Create a default project for this order
    const defaultProject = await db.project.create({
      data: {
        projectNumber: `TW/PD/25/${Date.now().toString().slice(-4)}`,
        title: orderName,
        description: `Multi-component assembly for ${orderName}`,
        userId: user.id,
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
        notes: 'Multi-assembly project created'
      }
    });

    // Calculate aggregated data for the order
    const totalQuantity = components.reduce(
      (sum, component) => sum + parseInt(component.qty || '0'),
      0
    );
    const componentTypesSet = new Set(
      components.map((c) => c.type).filter(Boolean)
    );
    const componentTypes = Array.from(componentTypesSet).join(', ');
    const processVendorsSet = new Set(
      components.map((c) => c.processVendor).filter(Boolean)
    );
    const processVendors = Array.from(processVendorsSet).join(', ');

    const order = await db.order.create({
      data: {
        orderNumber,
        projectId: defaultProject.id,
        userId: user.id,
        createdById: user.id,
        serviceType: 'FABRICATION_PROTOTYPING',
        status: 'RFQ_SUBMITTED',
        // Store complete order data including all components
        orderData: {
          orderName,
          components,
          totalComponents: components.length,
          totalQuantity,
          componentTypes,
          processVendors,
          isMultiAssembly: true,
          submittedAt: new Date().toISOString()
        }
      },
      include: {
        project: {
          select: {
            title: true
          }
        }
      }
    });

    return NextResponse.json(
      {
        success: true,
        order,
        message: `Multi-component assembly order created successfully with ${components.length} components`
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('API /api/orders/multi-assembly failed:', err);
    return NextResponse.json(
      { error: 'Internal server error', details: err.message },
      { status: 500 }
    );
  }
}
