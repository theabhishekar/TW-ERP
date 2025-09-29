'use client';

import React, { useState } from 'react';
import { DataTable } from '@/features/user-dashboard/components/data-table';
import { createPDColumns } from '@/features/user-dashboard/components/pd-columns';
// FormSubmissionModal import removed - now using dedicated page
import StatusUpdateModal from '@/components/modal/status-update-modal';
import { SupportDialog } from '@/features/user-dashboard/components/support-dialog';
import { PDProject, ProjectStatus } from '@/types/dashboard';
import { dashboardToKanbanStatus } from '@/lib/status-sync';
import { toast } from 'sonner';

interface UserProjectsTableProps {
  projects: PDProject[];
}

export function UserProjectsTable({ projects }: UserProjectsTableProps) {
  // Modal state removed - now using dedicated page
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatusItem, setSelectedStatusItem] =
    useState<PDProject | null>(null);
  const [showSupportDialog, setShowSupportDialog] = useState(false);
  const [selectedSupportItem, setSelectedSupportItem] =
    useState<PDProject | null>(null);

  const handleViewForm = (project: PDProject) => {
    window.location.href = `/dashboard/form-view/pd/${project.id}`;
  };

  const handleStatusUpdate = (project: PDProject) => {
    setSelectedStatusItem(project);
    setShowStatusModal(true);
  };

  const handleSupportRequest = (project: PDProject) => {
    setSelectedSupportItem(project);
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
    if (!selectedStatusItem) return;

    try {
      // Convert dashboard status to database enum format
      const dbStatus = dashboardToKanbanStatus(newStatus);

      const response = await fetch(
        `/api/projects/${selectedStatusItem.id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: dbStatus,
            notes: `Status updated to ${newStatus} by admin`
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      toast.success(`Project status updated to ${newStatus}`);

      // Close the modal
      handleCloseStatusModal();

      // Refresh the page to show updated status
      window.location.reload();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update project status');
    }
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

      {/* Form View Modal removed - now using dedicated page */}

      {showStatusModal && selectedStatusItem && (
        <StatusUpdateModal
          isOpen={showStatusModal}
          onClose={handleCloseStatusModal}
          currentStatus={selectedStatusItem.status}
          onStatusUpdate={handleStatusChange}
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
