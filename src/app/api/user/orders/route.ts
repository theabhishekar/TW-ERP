// @ts-nocheck
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

// Map database enum values to frontend status names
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
    const fabProOrders = orders.map((order: any) => {
      const orderData = order.orderData as any;
      console.log('Order ID:', order.orderNumber, 'Raw orderData:', orderData);

      // Handle multi-assembly orders
      if (orderData?.isMultiAssembly && orderData?.components) {
        return {
          id: order.id,
          orderId: order.orderNumber,
          orderName:
            orderData.orderName ||
            order.project?.title ||
            'Multi-Component Assembly',
          customerName: order.user
            ? `${order.user.firstName} ${order.user.lastName}`
            : 'Test User',
          startDate: order.createdAt.toISOString().split('T')[0],
          dueDate: orderData?.dueDate || '',
          createdAt: order.createdAt.toISOString(),
          status: mapDatabaseStatusToFrontend(order.status),
          // For multi-assembly orders, use aggregated data
          quantity: orderData.totalQuantity?.toString() || '',
          materialType: orderData.componentTypes || 'Assembly Components',
          processFlow: orderData.processVendors || 'Assembly Process',
          // Convert components to parts format for consistency with existing UI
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
            isAssemblyComponent: true,
            driveLinks: component.driveLinks || orderData?.driveLinks || null
          })),
          // Mark as assembly order
          isAssemblyOrder: true,
          // Include all form data from orderData JSON field
          ...orderData
        };
      }

      // Handle multi-part orders
      if (orderData?.isMultiPart && orderData?.parts) {
        return {
          id: order.id,
          orderId: order.orderNumber,
          orderName:
            orderData.orderName || order.project?.title || 'Multi-Part Order',
          customerName: order.user
            ? `${order.user.firstName} ${order.user.lastName}`
            : 'Test User',
          startDate: order.createdAt.toISOString().split('T')[0],
          dueDate: orderData?.dueDate || '',
          createdAt: order.createdAt.toISOString(),
          status: mapDatabaseStatusToFrontend(order.status),
          // For multi-part orders, use aggregated data
          quantity: orderData.totalQuantity?.toString() || '',
          materialType: orderData.materialTypes || '',
          processFlow: orderData.processFlows || '',
          // Include the parts array
          parts: orderData.parts.map((part: any, index: number) => ({
            id: `${order.id}-part-${index}`,
            ...part,
            customMaterialType: part.customMaterialType || ''
          })),
          // Include all form data from orderData JSON field
          ...orderData
        };
      }

      // Handle single-part orders (legacy format)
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
        // For single-part orders, create a parts array with one item for consistency
        parts: [
          {
            id: `${order.id}-part-0`,
            partName: orderData?.partName || orderData?.orderName || 'Part',
            quantity: orderData?.quantity || '',
            materialType: orderData?.materialType || '',
            customMaterialType: orderData?.customMaterialType || '',
            materialGrade: orderData?.materialGrade || '',
            requiresQC: orderData?.requiresQC || '',
            processFlow: orderData?.processFlow || '',
            subProcess: orderData?.subProcess || '',
            postProcessing: orderData?.postProcessing || '',
            qcNotes: orderData?.qcNotes || '',
            processSteps: orderData?.processSteps || [],
            files: orderData?.files || orderData?.selectedFiles || null,
            driveLinks: orderData?.driveLinks || null
          }
        ],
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
