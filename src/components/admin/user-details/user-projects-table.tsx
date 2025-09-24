'use client';

import React, { useState } from 'react';
import { DataTable } from '@/features/user-dashboard/components/data-table';
import { createPDColumns } from '@/features/user-dashboard/components/pd-columns';
import FormSubmissionModal from '@/components/modal/form-submission-modal';
import StatusUpdateModal from '@/components/modal/status-update-modal';
import { SupportDialog } from '@/features/user-dashboard/components/support-dialog';
import { PDProject } from '@/types/dashboard';

interface UserProjectsTableProps {
  projects: PDProject[];
}

export function UserProjectsTable({ projects }: UserProjectsTableProps) {
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedFormData, setSelectedFormData] = useState<PDProject | null>(
    null
  );
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatusItem, setSelectedStatusItem] =
    useState<PDProject | null>(null);
  const [showSupportDialog, setShowSupportDialog] = useState(false);
  const [selectedSupportItem, setSelectedSupportItem] =
    useState<PDProject | null>(null);

  const handleViewForm = (project: PDProject) => {
    setSelectedFormData(project);
    setShowFormModal(true);
  };

  const handleStatusUpdate = (project: PDProject) => {
    setSelectedStatusItem(project);
    setShowStatusModal(true);
  };

  const handleSupportRequest = (project: PDProject) => {
    setSelectedSupportItem(project);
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

  const pdColumns = createPDColumns(
    handleViewForm,
    handleStatusUpdate,
    handleSupportRequest,
    'ADMIN' // Admin role to show all columns
  );

  return (
    <>
      <DataTable
        columns={pdColumns}
        data={projects}
        searchKey='projectName'
        searchPlaceholder='Search projects...'
      />

      {/* Modals */}
      {showFormModal && selectedFormData && (
        <FormSubmissionModal
          isOpen={showFormModal}
          onClose={handleCloseModal}
          data={selectedFormData}
          type='PD'
        />
      )}

      {showStatusModal && selectedStatusItem && (
        <StatusUpdateModal
          isOpen={showStatusModal}
          onClose={handleCloseStatusModal}
          currentStatus={selectedStatusItem.status}
          onStatusUpdate={(status) => console.log('Status update:', status)}
          itemName={selectedStatusItem.projectName}
        />
      )}

      {showSupportDialog && selectedSupportItem && (
        <SupportDialog
          open={showSupportDialog}
          onOpenChange={setShowSupportDialog}
          record={selectedSupportItem}
          type='project'
        />
      )}
    </>
  );
}
