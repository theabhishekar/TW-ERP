// @ts-nocheck
import { requireInternalRole, getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import ClientRecordsPage from '@/features/admin/components/client-records-page';
import { redirect } from 'next/navigation';
import { ProjectStatus } from '@/types/dashboard';

async function getClientRecords() {
  const [projects, orders] = await Promise.all([
    db.project.findMany({
      where: { serviceType: 'PRODUCT_DEVELOPMENT' },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            crmIntake: { select: { organizationName: true } }
          }
        }
      }
    }),
    db.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { title: true } },
        user: {
          select: {
            firstName: true,
            lastName: true,
            crmIntake: { select: { organizationName: true } }
          }
        }
      }
    })
  ]);

  const pdProjects = projects.map((project: any) => {
    const formData = project.formData as any;
    return {
      id: project.id,
      projectId: project.projectNumber,
      projectName: project.title,
      customerName: `${project.user.firstName} ${project.user.lastName}`,
      startDate: project.createdAt.toISOString().split('T')[0],
      dueDate: formData?.dueDate || '',
      createdAt: project.createdAt.toISOString(),
      status: project.status.replace('_', ' ') as ProjectStatus,
      briefOverview: project.description,
      applicationUseCase: formData?.applicationUseCase || '',
      projectDuration: formData?.projectDuration || '',
      organizationName:
        project.user.crmIntake?.organizationName ||
        formData?.organizationName ||
        '',
      description: project.description,
      requirements: '',
      budget: 0,
      timeline: '',
      serviceType: project.serviceType,
      updatedAt: project.updatedAt.toISOString(),
      ...formData
    };
  });

  const fabProOrders = orders.map((order: any) => {
    const orderData = order.orderData as any;

    if (orderData?.isMultiAssembly && orderData?.components) {
      return {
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
        status: order.status.replace('_', ' ') as ProjectStatus,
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
    }

    if (orderData?.isMultiPart && orderData?.parts) {
      return {
        id: order.id,
        orderId: order.orderNumber,
        orderName:
          orderData.orderName || order.project?.title || 'Multi-Part Order',
        customerName: `${order.user.firstName} ${order.user.lastName}`,
        startDate: order.createdAt.toISOString().split('T')[0],
        dueDate: orderData?.dueDate || '',
        createdAt: order.createdAt.toISOString(),
        status: order.status.replace('_', ' ') as ProjectStatus,
        quantity: orderData.totalQuantity?.toString() || '',
        materialType: orderData.materialTypes || '',
        processFlow: orderData.processFlows || '',
        parts: orderData.parts.map((part: any, index: number) => ({
          id: `${order.id}-part-${index}`,
          ...part
        })),
        ...orderData
      };
    }

    return {
      id: order.id,
      orderId: order.orderNumber,
      orderName: orderData?.orderName || order.project?.title || 'Order',
      customerName: `${order.user.firstName} ${order.user.lastName}`,
      startDate: order.createdAt.toISOString().split('T')[0],
      dueDate: orderData?.dueDate || '',
      createdAt: order.createdAt.toISOString(),
      status: order.status.replace('_', ' ') as ProjectStatus,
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
          files: orderData?.files || orderData?.selectedFiles || null
        }
      ],
      ...orderData
    };
  });

  return { pdProjects, fabProOrders };
}

export default async function Page() {
  let user;
  try {
    user = await requireInternalRole();
  } catch (error) {
    redirect('/auth/sign-in');
  }

  const { pdProjects, fabProOrders } = await getClientRecords();

  return (
    <ClientRecordsPage
      initialPdProjects={pdProjects}
      initialFabProOrders={fabProOrders}
      userRole={user.role}
    />
  );
}
