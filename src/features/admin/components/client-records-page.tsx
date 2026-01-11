// @ts-nocheck
'use client';

import { useState } from 'react';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Package } from 'lucide-react';
import { DataTable } from '@/features/user-dashboard/components/data-table';
import { createPDColumns } from '@/features/user-dashboard/components/pd-columns';
import { createFabProColumns } from '@/features/user-dashboard/components/fab-pro-columns';
import StatusUpdateModal from '@/components/modal/status-update-modal';
import { PDProject, FabProOrder, ProjectStatus } from '@/types/dashboard';

import { showToast } from '@/lib/toast';
type ViewType = 'pd' | 'fab-pro';

interface ClientRecordsPageProps {
  initialPdProjects: PDProject[];
  initialFabProOrders: FabProOrder[];
  userRole?: string;
}

export default function ClientRecordsPage({
  initialPdProjects,
  initialFabProOrders,
  userRole = 'ADMIN'
}: ClientRecordsPageProps) {
  const [currentView, setCurrentView] = useState<ViewType>('pd');
  const pdProjects = initialPdProjects;
  const fabProOrders = initialFabProOrders;

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatusItem, setSelectedStatusItem] = useState<
    PDProject | FabProOrder | null
  >(null);
  const [statusModalType, setStatusModalType] = useState<'PD' | 'FAB_PRO'>(
    'PD'
  );

  const handleViewForm = (
    data: PDProject | FabProOrder,
    type: 'PD' | 'FAB_PRO'
  ) => {
    const routeType = type === 'PD' ? 'pd' : 'fab-pro';
    window.location.href = `/admin/form-view/${routeType}/${data.id}`;
  };

  const handleStatusUpdate = (
    data: PDProject | FabProOrder,
    type: 'PD' | 'FAB_PRO'
  ) => {
    setSelectedStatusItem(data);
    setStatusModalType(type);
    setShowStatusModal(true);
  };

  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setSelectedStatusItem(null);
  };

  const handleStatusChange = async (newStatus: ProjectStatus) => {
    if (!selectedStatusItem) return;

    try {
      const itemType = statusModalType === 'PD' ? 'project' : 'order';
      const response = await fetch('/api/admin/status-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: selectedStatusItem.id,
          itemType,
          newStatus
        })
      });

      if (response.ok) {
        console.log('Status updated successfully');
        // Refresh the page to show updated data
        window.location.reload();
      } else {
        const error = await response.json();
        showToast.error(
          'Failed to update status',
          error.error || 'Please try again later.'
        );
      }
    } catch (error) {
      console.error('Error updating status:', error);
      showToast.error('Error updating status', 'An unexpected error occurred.');
    }

    handleCloseStatusModal();
  };

  const handleSupportRequest = (data: PDProject | FabProOrder) => {
    // Support request functionality
  };

  const handleViewParts = (order: FabProOrder) => {
    window.location.href = `/admin/client-records/orders/${order.id}/parts`;
  };

  const pdColumns = createPDColumns(
    (project) => handleViewForm(project, 'PD'),
    (project) => handleStatusUpdate(project, 'PD'),
    handleSupportRequest,
    userRole
  );

  const fabProColumns = createFabProColumns(
    (order) => handleViewForm(order, 'FAB_PRO'),
    (order) => handleStatusUpdate(order, 'FAB_PRO'),
    handleSupportRequest,
    userRole,
    handleViewParts
  );

  const isPDView = currentView === 'pd';

  return (
    <PageContainer scrollable>
      <div className='w-full space-y-6'>
        <div>
          <h1 className='text-3xl font-bold'>Client Records</h1>
          <p className='text-muted-foreground'>
            View all client PD projects and Fab & Mfg orders
          </p>
        </div>

        <div className='flex items-center gap-2'>
          <Button
            variant={isPDView ? 'default' : 'outline'}
            onClick={() => setCurrentView('pd')}
            className='flex items-center gap-2'
          >
            <FileText className='h-4 w-4' />
            Product Development (PD)
            <Badge variant='secondary' className='ml-2'>
              {pdProjects.length}
            </Badge>
          </Button>
          <Button
            variant={!isPDView ? 'default' : 'outline'}
            onClick={() => setCurrentView('fab-pro')}
            className='flex items-center gap-2'
          >
            <Package className='h-4 w-4' />
            Fab & Mfg
            <Badge variant='secondary' className='ml-2'>
              {fabProOrders.length}
            </Badge>
          </Button>
        </div>

        <Card className='w-full'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              {isPDView ? (
                <>
                  <FileText className='h-5 w-5' />
                  Product Development Records
                </>
              ) : (
                <>
                  <Package className='h-5 w-5' />
                  Fab & Mfg Records
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isPDView ? (
              <DataTable
                columns={pdColumns}
                data={pdProjects}
                searchKey='projectName'
                searchPlaceholder='Search projects...'
              />
            ) : (
              <DataTable
                columns={fabProColumns}
                data={fabProOrders}
                searchKeys={[
                  'orderName',
                  'orderId',
                  'customerName',
                  'materialType',
                  'status',
                  'startDate',
                  'parts'
                ]}
                searchPlaceholder='Search orders by name, ID, customer, material, status, parts, dates...'
              />
            )}
          </CardContent>
        </Card>

        {showStatusModal && selectedStatusItem && (
          <StatusUpdateModal
            isOpen={showStatusModal}
            onClose={handleCloseStatusModal}
            currentStatus={selectedStatusItem.status}
            onStatusUpdate={handleStatusChange}
            itemName={
              statusModalType === 'PD'
                ? (selectedStatusItem as PDProject).projectName
                : (selectedStatusItem as FabProOrder).orderName
            }
            userRole={userRole}
          />
        )}
      </div>
    </PageContainer>
  );
}
