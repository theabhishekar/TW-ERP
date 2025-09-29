'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Package } from 'lucide-react';
import { DataTable } from '@/features/user-dashboard/components/data-table';
import { createPDColumns } from '@/features/user-dashboard/components/pd-columns';
import { createFabProColumns } from '@/features/user-dashboard/components/fab-pro-columns';
// FormViewModal import removed - now using dedicated page
import StatusUpdateModal from '@/components/modal/status-update-modal';
import { SupportDialog } from '@/features/user-dashboard/components/support-dialog';
import { PDProject, FabProOrder, ProjectStatus } from '@/types/dashboard';
import { dashboardToKanbanStatus } from '@/lib/status-sync';
import { toast } from 'sonner';

interface UserProjectsAndOrdersProps {
  projects: PDProject[];
  orders: FabProOrder[];
  userName: string;
}

export function UserProjectsAndOrders({
  projects: initialProjects,
  orders: initialOrders,
  userName
}: UserProjectsAndOrdersProps) {
  const [currentView, setCurrentView] = useState<'projects' | 'orders'>(
    'projects'
  );

  // Local state to handle updates
  const [projects, setProjects] = useState<PDProject[]>(initialProjects);
  const [orders, setOrders] = useState<FabProOrder[]>(initialOrders);

  // Update local state when props change
  useEffect(() => {
    setProjects(initialProjects);
    setOrders(initialOrders);
  }, [initialProjects, initialOrders]);

  // Modal states removed - now using dedicated page
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatusItem, setSelectedStatusItem] = useState<
    PDProject | FabProOrder | null
  >(null);
  const [statusModalType, setStatusModalType] = useState<'PD' | 'FAB_PRO'>(
    'PD'
  );
  const [showSupportDialog, setShowSupportDialog] = useState(false);
  const [selectedSupportItem, setSelectedSupportItem] = useState<
    PDProject | FabProOrder | null
  >(null);
  const [supportDialogType, setSupportDialogType] = useState<
    'project' | 'order'
  >('project');

  const handleViewForm = (
    data: PDProject | FabProOrder,
    type: 'PD' | 'FAB_PRO'
  ) => {
    const routeType = type === 'PD' ? 'pd' : 'fab-pro';
    window.location.href = `/dashboard/form-view/${routeType}/${data.id}`;
  };

  const handleStatusUpdate = (
    data: PDProject | FabProOrder,
    type: 'PD' | 'FAB_PRO'
  ) => {
    setSelectedStatusItem(data);
    setStatusModalType(type);
    setShowStatusModal(true);
  };

  const handleSupportRequest = (
    data: PDProject | FabProOrder,
    type: 'project' | 'order'
  ) => {
    setSelectedSupportItem(data);
    setSupportDialogType(type);
    setShowSupportDialog(true);
  };

  // handleCloseModal removed - no longer needed

  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setSelectedStatusItem(null);
  };

  const handleCloseSupportDialog = () => {
    setShowSupportDialog(false);
    setSelectedSupportItem(null);
  };

  const handleStatusChange = async (newStatus: ProjectStatus) => {
    if (!selectedStatusItem) {
      console.error('No selected status item');
      return;
    }

    console.log('Starting status update...');
    console.log('Selected item:', selectedStatusItem);
    console.log('Modal type:', statusModalType);
    console.log('New status:', newStatus);

    try {
      // Convert dashboard status to database enum format
      const dbStatus = dashboardToKanbanStatus(newStatus);

      // Use the correct API endpoint based on item type
      const apiEndpoint =
        statusModalType === 'PD'
          ? `/api/projects/${selectedStatusItem.id}/status`
          : `/api/orders/${selectedStatusItem.id}/status`;

      console.log('API request details:', {
        endpoint: apiEndpoint,
        itemId: selectedStatusItem.id,
        newStatus,
        dbStatus,
        modalType: statusModalType,
        requestBody: {
          status: dbStatus,
          notes: `Status updated to ${newStatus} by admin`
        }
      });

      const response = await fetch(apiEndpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: dbStatus,
          notes: `Status updated to ${newStatus} by admin`
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error Details:');
        console.error('Status:', response.status);
        console.error('Status Text:', response.statusText);
        console.error('Response Body:', errorData);
        console.error('Full Response:', response);
        throw new Error(
          `Failed to update status: ${response.status} ${response.statusText} - ${errorData}`
        );
      }

      const itemType = statusModalType === 'PD' ? 'Project' : 'Order';
      toast.success(`${itemType} status updated to ${newStatus}`);

      // Close the modal
      handleCloseStatusModal();

      // Refresh the page to show updated status
      window.location.reload();
    } catch (error) {
      console.error('Error updating status:', error);
      const itemType = statusModalType === 'PD' ? 'project' : 'order';
      toast.error(`Failed to update ${itemType} status`);
    }
  };

  const pdColumns = createPDColumns(
    (project) => handleViewForm(project, 'PD'),
    (project) => handleStatusUpdate(project, 'PD'),
    (project) => handleSupportRequest(project, 'project'),
    'ADMIN' // Admin role to show all columns
  );

  const fabProColumns = createFabProColumns(
    (order) => handleViewForm(order, 'FAB_PRO'),
    (order) => handleStatusUpdate(order, 'FAB_PRO'),
    (order) => handleSupportRequest(order, 'order'),
    'ADMIN' // Admin role to show all columns
  );

  const isProjectsView = currentView === 'projects';

  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle>User {isProjectsView ? 'Projects' : 'Orders'}</CardTitle>
            <p className='text-muted-foreground mt-1 text-sm'>
              All {isProjectsView ? 'projects' : 'orders'} for {userName} (
              {isProjectsView ? projects.length : orders.length}{' '}
              {isProjectsView ? 'projects' : 'orders'})
            </p>
          </div>

          {/* Toggle Buttons */}
          <div className='flex items-center gap-2'>
            <Button
              variant={isProjectsView ? 'default' : 'outline'}
              onClick={() => setCurrentView('projects')}
              className='flex items-center gap-2'
            >
              <FileText className='h-4 w-4' />
              Projects
              <Badge variant='secondary' className='ml-2'>
                {projects.length}
              </Badge>
            </Button>
            <Button
              variant={!isProjectsView ? 'default' : 'outline'}
              onClick={() => setCurrentView('orders')}
              className='flex items-center gap-2'
            >
              <Package className='h-4 w-4' />
              Orders
              <Badge variant='secondary' className='ml-2'>
                {orders.length}
              </Badge>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isProjectsView ? (
          <DataTable
            columns={pdColumns}
            data={projects}
            searchKey='projectName'
            searchPlaceholder='Search projects...'
          />
        ) : (
          <DataTable
            columns={fabProColumns}
            data={orders}
            searchKey='orderName'
            searchPlaceholder='Search orders...'
          />
        )}
      </CardContent>

      {/* Form View Modal removed - now using dedicated page */}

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
        />
      )}

      {showSupportDialog && selectedSupportItem && (
        <SupportDialog
          open={showSupportDialog}
          onOpenChange={setShowSupportDialog}
          record={selectedSupportItem}
          type={supportDialogType}
        />
      )}
    </Card>
  );
}
