'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Package } from 'lucide-react';
import { DataTable } from '@/features/user-dashboard/components/data-table';
import { createPDColumns } from '@/features/user-dashboard/components/pd-columns';
import { createFabProColumns } from '@/features/user-dashboard/components/fab-pro-columns';
import FormSubmissionModal from '@/components/modal/form-submission-modal';
import StatusUpdateModal from '@/components/modal/status-update-modal';
import { SupportDialog } from '@/features/user-dashboard/components/support-dialog';
import { PDProject, FabProOrder, ProjectStatus } from '@/types/dashboard';

interface UserProjectsAndOrdersProps {
  projects: PDProject[];
  orders: FabProOrder[];
  userName: string;
}

export function UserProjectsAndOrders({
  projects,
  orders,
  userName
}: UserProjectsAndOrdersProps) {
  const [currentView, setCurrentView] = useState<'projects' | 'orders'>(
    'projects'
  );

  // Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedFormData, setSelectedFormData] = useState<
    PDProject | FabProOrder | null
  >(null);
  const [modalType, setModalType] = useState<'PD' | 'FAB_PRO'>('PD');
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
    setSelectedFormData(data);
    setModalType(type);
    setShowFormModal(true);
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

  const handleCloseModal = () => {
    setShowFormModal(false);
    setSelectedFormData(null);
  };

  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setSelectedStatusItem(null);
  };

  const handleCloseSupportDialog = () => {
    setShowSupportDialog(false);
    setSelectedSupportItem(null);
  };

  const handleStatusChange = (newStatus: ProjectStatus) => {
    // In admin view, we don't update status directly - just log it
    console.log('Status update request:', newStatus);
    handleCloseStatusModal();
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

      {/* Modals */}
      {showFormModal && selectedFormData && (
        <FormSubmissionModal
          isOpen={showFormModal}
          onClose={handleCloseModal}
          data={selectedFormData}
          type={modalType}
        />
      )}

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
