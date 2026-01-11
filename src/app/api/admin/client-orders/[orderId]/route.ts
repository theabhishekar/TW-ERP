// @ts-nocheck
import { NextResponse } from 'next/server';
import { requireInternalRole } from '@/lib/auth';
import { db } from '@/lib/db';

function mapDatabaseStatusToFrontend(status: string) {
  const statusMap: Record<string, string> = {
    RFQ_SUBMITTED: 'RFQ Submitted',
    QUOTE_SUBMITTED: 'Quote Submitted',
    PAYMENT_PENDING: 'Payment Pending',
    FABRICATION: 'Fabrication',
    COMPLETE: 'Complete',
    CLOSED: 'Closed'
  };
  return statusMap[status] || status;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    await requireInternalRole();
    const { orderId } = await params;

    const order = await db.order.findUnique({
      where: { id: orderId },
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

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const orderData = order.orderData as any;

    let fabProOrder;

    if (orderData?.isMultiAssembly && orderData?.components) {
      fabProOrder = {
        id: order.id,
        orderId: order.orderNumber,
        orderName:
          orderData.orderName ||
          order.project?.title ||
          'Multi-Component Assembly',
        customerName: `${order.user.firstName} ${order.user.lastName}`,
        startDate: order.createdAt.toISOString().split('T')[0],
        dueDate: orderData?.dueDate || '',
        createdAt: order.createdAt.toISOString(),
        status: mapDatabaseStatusToFrontend(order.status),
        quantity: orderData.totalQuantity?.toString() || '',
        materialType: orderData.componentTypes || 'Assembly Components',
        processFlow: orderData.processVendors || 'Assembly Process',
        parts: orderData.components.map((component: any, index: number) => ({
          id: `${order.id}-component-${index}`,
          partName: component.partName,
          quantity: component.qty,
          materialType: component.type,
          processFlow: component.processVendor,
          itemNo: component.itemNo,
          categorySubAssembly: component.categorySubAssembly,
          partDescription: component.partDescription,
          modelNumber: component.modelNumber,
          unitsForQty: component.unitsForQty,
          packagingRequirements: component.packagingRequirements,
          specialCertifications: component.specialCertifications,
          isAssemblyComponent: true
        })),
        isAssemblyOrder: true,
        ...orderData
      };
    } else if (orderData?.isMultiPart && orderData?.parts) {
      fabProOrder = {
        id: order.id,
        orderId: order.orderNumber,
        orderName:
          orderData.orderName || order.project?.title || 'Multi-Part Order',
        customerName: `${order.user.firstName} ${order.user.lastName}`,
        startDate: order.createdAt.toISOString().split('T')[0],
        dueDate: orderData?.dueDate || '',
        createdAt: order.createdAt.toISOString(),
        status: mapDatabaseStatusToFrontend(order.status),
        quantity: orderData.totalQuantity?.toString() || '',
        materialType: orderData.materialTypes || '',
        processFlow: orderData.processFlows || '',
        parts: orderData.parts.map((part: any, index: number) => ({
          id: `${order.id}-part-${index}`,
          ...part,
          driveLinks: part.driveLinks || orderData.driveLinks
        })),
        ...orderData
      };
    } else {
      fabProOrder = {
        id: order.id,
        orderId: order.orderNumber,
        orderName: orderData?.orderName || order.project?.title || 'Order',
        customerName: `${order.user.firstName} ${order.user.lastName}`,
        startDate: order.createdAt.toISOString().split('T')[0],
        dueDate: orderData?.dueDate || '',
        createdAt: order.createdAt.toISOString(),
        status: mapDatabaseStatusToFrontend(order.status),
        quantity: orderData?.quantity || '',
        materialType: orderData?.materialType || '',
        processFlow: orderData?.processFlow || '',
        parts: [
          {
            id: `${order.id}-part-0`,
            partName: orderData?.partName || orderData?.orderName || 'Part',
            quantity: orderData?.quantity || '',
            materialType: orderData?.materialType || '',
            materialGrade: orderData?.materialGrade || '',
            requiresQC: orderData?.requiresQC || '',
            processFlow: orderData?.processFlow || '',
            subProcess: orderData?.subProcess || '',
            postProcessing: orderData?.postProcessing || '',
            qcNotes: orderData?.qcNotes || '',
            processSteps: orderData?.processSteps || [],
            files: orderData?.files || orderData?.selectedFiles || null,
            driveLinks: orderData?.driveLinks
          }
        ],
        ...orderData
      };
    }

    return NextResponse.json({ order: fabProOrder });
  } catch (error) {
    console.error('Get client order error:', error);
    return NextResponse.json({ error: 'Failed to get order' }, { status: 500 });
  }
}
