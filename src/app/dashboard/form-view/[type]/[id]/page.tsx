// @ts-nocheck
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
// Update the import path to the correct relative location
// Update the import path to the correct relative location
import { FormViewPage } from '@/features/user-dashboard/components/form-view-page';
import { PDProject, FabProOrder, ProjectStatus } from '@/types/dashboard';

interface FormViewPageProps {
  params: Promise<{
    type: 'pd' | 'fab-pro';
    id: string;
  }>;
}

async function getProjectData(type: string, id: string) {
  if (type === 'pd') {
    const project = await db.project.findUnique({
      where: { id },
      include: {
        user: true
      }
    });

    if (!project) return null;

    const formData = project.formData as any;
    const pdProject: PDProject = {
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
      organizationName: formData?.organizationName || '',
      description: project.description,
      requirements: '',
      budget: 0,
      timeline: '',
      serviceType: project.serviceType,
      updatedAt: project.updatedAt.toISOString(),
      // Include all form data for the form view functionality
      ...formData
    };

    return pdProject;
  } else if (type === 'fab-pro') {
    const order = await db.order.findUnique({
      where: { id },
      include: {
        user: true,
        project: true
      }
    });

    if (!order) return null;

    const orderData = order.orderData as any;
    const fabProOrder: FabProOrder = {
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
      // Include all form data for the form view functionality
      ...orderData
    };

    return fabProOrder;
  }

  return null;
}

export default async function FormViewPageRoute({ params }: FormViewPageProps) {
  const { type, id } = await params;

  const data = await getProjectData(type, id);

  if (!data) {
    notFound();
  }

  return <FormViewPage data={data} type={type === 'pd' ? 'PD' : 'FAB_PRO'} />;
}
