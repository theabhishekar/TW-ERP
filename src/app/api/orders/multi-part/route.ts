import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireActiveUser } from '@/lib/auth';

// Configure the runtime and maximum request size
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes timeout

export async function POST(req: Request) {
  try {
    // Ensure user is authenticated and not disabled
    const user = await requireActiveUser();

    const body = await req.json();
    console.log('Multi-part orders API received:', body);

    const { orderName, parts } = body;

    if (!orderName || !parts || !Array.isArray(parts) || parts.length === 0) {
      return NextResponse.json(
        { error: 'Order name and parts array are required' },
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
        description: `Multi-part project for ${orderName}`,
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
        notes: 'Multi-part project created'
      }
    });

    // Calculate aggregated data for the order
    const totalQuantity = parts.reduce(
      (sum, part) => sum + parseInt(part.quantity || '0'),
      0
    );
    const materialTypesSet = new Set(
      parts.map((p) => p.materialType).filter(Boolean)
    );
    const materialTypes = Array.from(materialTypesSet).join(', ');
    const processFlowsSet = new Set(
      parts.map((p) => p.processFlow).filter(Boolean)
    );
    const processFlows = Array.from(processFlowsSet).join(', ');

    const order = await db.order.create({
      data: {
        orderNumber,
        projectId: defaultProject.id,
        userId: user.id,
        createdById: user.id,
        serviceType: 'FABRICATION_PROTOTYPING',
        status: 'RFQ_SUBMITTED',
        // Store complete order data including all parts
        orderData: {
          orderName,
          parts,
          totalParts: parts.length,
          totalQuantity,
          materialTypes,
          processFlows,
          isMultiPart: true,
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
        message: `Multi-part order created successfully with ${parts.length} parts`
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('API /api/orders/multi-part failed:', err);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
