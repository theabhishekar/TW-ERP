// @ts-nocheck
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Package, BarChart3, Kanban, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useDashboardStore } from '../store/dashboard-store';
import { DataTable } from './data-table';
import { createPDColumns } from './pd-columns';
import { createFabProColumns } from './fab-pro-columns';
import { createEventColumns } from './event-columns';
// FormViewModal import removed - now using dedicated page
import EnhancedStatusUpdateModal from '@/components/modal/enhanced-status-update-modal';
import { SupportDialog } from './support-dialog';
import {
  DashboardDataType,
  PDProject,
  FabProOrder,
  ProjectStatus
} from '@/types/dashboard';

// Status mapping between old dashboard types and new Prisma types
type PrismaProjectStatus =
  | 'RFQ_SUBMITTED'
  | 'QUOTE_SUBMITTED'
  | 'PAYMENT_PENDING'
  | 'FABRICATION'
  | 'COMPLETE'
  | 'CLOSED';

const mapOldStatusToNew = (oldStatus: ProjectStatus): PrismaProjectStatus => {
  switch (oldStatus) {
    case 'RFQ Submitted':
      return 'RFQ_SUBMITTED';
    case 'Quote Submitted':
      return 'QUOTE_SUBMITTED';
    case 'Payment Pending':
      return 'PAYMENT_PENDING';
    case 'Fabrication':
      return 'FABRICATION';
    case 'Complete':
      return 'COMPLETE';
    case 'Closed':
      return 'CLOSED';
    default:
      return 'RFQ_SUBMITTED';
  }
};

const mapNewStatusToOld = (newStatus: PrismaProjectStatus): ProjectStatus => {
  switch (newStatus) {
    case 'RFQ_SUBMITTED':
      return 'RFQ Submitted';
    case 'QUOTE_SUBMITTED':
      return 'Quote Submitted';
    case 'PAYMENT_PENDING':
      return 'Payment Pending';
    case 'FABRICATION':
      return 'Fabrication';
    case 'COMPLETE':
      return 'Complete';
    case 'CLOSED':
      return 'Closed';
    default:
      return 'RFQ Submitted';
  }
};

export default function DashboardTables() {
  const {
    pdProjects,
    fabProOrders,
    events,
    currentView,
    setCurrentView,
    clearPersistentData,
    updatePDProjectStatus,
    updateFabProOrderStatus,
    loadProjectsFromAPI,
    loadOrdersFromAPI,
    loadEventsFromAPI,
    isLoading
  } = useDashboardStore();

  // User state for role-based column visibility
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData.user);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    };

    fetchUser();
  }, []);

  // Load projects and orders from API on component mount
  useEffect(() => {
    loadProjectsFromAPI();
    loadOrdersFromAPI();
    loadEventsFromAPI();
  }, [loadProjectsFromAPI, loadOrdersFromAPI, loadEventsFromAPI]);

  // Modal state removed - now using dedicated page

  // Status update modal state
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatusItem, setSelectedStatusItem] = useState<
    PDProject | FabProOrder | null
  >(null);
  const [statusModalType, setStatusModalType] = useState<'PD' | 'FAB_PRO'>(
    'PD'
  );

  // Support dialog state
  const [showSupportDialog, setShowSupportDialog] = useState(false);
  const [selectedSupportItem, setSelectedSupportItem] = useState<
    PDProject | FabProOrder | null
  >(null);
  const [supportDialogType, setSupportDialogType] = useState<
    'project' | 'order'
  >('project');

  // Parts details now handled by dedicated page

  const handleViewChange = (view: DashboardDataType) => {
    setCurrentView(view);
  };

  const handleViewForm = (
    data: PDProject | FabProOrder,
    type: 'PD' | 'FAB_PRO'
  ) => {
    const routeType = type === 'PD' ? 'pd' : 'fab-pro';
    window.location.href = `/dashboard/form-view/${routeType}/${data.id}`;
  };

  // handleCloseModal removed - no longer needed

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
      if (statusModalType === 'PD') {
        await updatePDProjectStatus(selectedStatusItem.id, newStatus);
      } else {
        await updateFabProOrderStatus(selectedStatusItem.id, newStatus);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleSupportRequest = (
    data: PDProject | FabProOrder,
    type: 'project' | 'order'
  ) => {
    setSelectedSupportItem(data);
    setSupportDialogType(type);
    setShowSupportDialog(true);
  };

  const handleViewParts = (order: FabProOrder) => {
    // Navigate to the same form view page that clients use
    window.location.href = `/dashboard/form-view/fab-pro/${order.id}`;
  };

  // Removed parts modal handlers since we're using a dedicated page now

  const isPDView = currentView === 'pd';
  const isFabProView = currentView === 'fab-pro';
  const isEventsView = currentView === 'events';

  // Memoize columns with handlers
  const pdColumnsWithHandlers = useMemo(
    () =>
      createPDColumns(
        (project) => handleViewForm(project, 'PD'),
        (project) => handleStatusUpdate(project, 'PD'),
        (project) => handleSupportRequest(project, 'project'),
        user?.role
      ),
    [user?.role]
  );

  const fabProColumnsWithHandlers = useMemo(
    () =>
      createFabProColumns(
        (order) => handleViewForm(order, 'FAB_PRO'),
        (order) => handleStatusUpdate(order, 'FAB_PRO'),
        (order) => handleSupportRequest(order, 'order'),
        user?.role,
        (order) => handleViewParts(order)
      ),
    [user?.role]
  );

  const eventColumnsWithHandlers = useMemo(() => createEventColumns(), []);

  // Calculate stats
  const pdStats = {
    total: pdProjects.length
  };

  const fabProStats = {
    total: fabProOrders.length
  };

  const eventsStats = {
    total: events.length
  };

  const currentStats = isPDView
    ? pdStats
    : isFabProView
      ? fabProStats
      : eventsStats;

  return (
    <div className='w-full space-y-6'>
      {/* Toggle Buttons */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-center gap-2'>
          <Button
            variant={isPDView ? 'default' : 'outline'}
            onClick={() => handleViewChange('pd')}
            className='flex items-center gap-2'
          >
            <FileText className='h-4 w-4' />
            PD Projects
            <Badge variant='secondary' className='ml-2'>
              {pdProjects.length}
            </Badge>
          </Button>
          <Button
            variant={isFabProView ? 'default' : 'outline'}
            onClick={() => handleViewChange('fab-pro')}
            className='flex items-center gap-2'
          >
            <Package className='h-4 w-4' />
            Fab & Mfg Orders
            <Badge variant='secondary' className='ml-2'>
              {fabProOrders.length}
            </Badge>
          </Button>
          <Button
            variant={isEventsView ? 'default' : 'outline'}
            onClick={() => handleViewChange('events')}
            className='flex items-center gap-2'
          >
            <Calendar className='h-4 w-4' />
            Events
            <Badge variant='secondary' className='ml-2'>
              {events.length}
            </Badge>
          </Button>
        </div>

        <div className='flex items-center gap-2'>
          {['CLIENT', 'ADMIN', 'MANAGER', 'INTERNAL_USER'].includes(
            user?.role
          ) && (
            <>
              <Link href='/dashboard/kanban'>
                <Button variant='outline'>
                  <Kanban className='mr-2 h-4 w-4' />
                  Stages
                </Button>
              </Link>
              <Link href='/dashboard/calendar'>
                <Button variant='outline'>
                  <Calendar className='mr-2 h-4 w-4' />
                  My Calendar
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Clear button for testing - remove after production */}
        {(pdProjects.length > 0 || fabProOrders.length > 0) &&
          user?.role === 'ADMIN' && (
            <Button
              variant='destructive'
              size='sm'
              onClick={async () => {
                if (
                  confirm(
                    'Are you sure you want to DELETE ALL projects and orders for ALL users? This cannot be undone.'
                  )
                ) {
                  try {
                    const res = await fetch(
                      '/api/admin/clear-projects-orders',
                      { method: 'POST' }
                    );
                    if (!res.ok) {
                      const err = await res.json();
                      alert(
                        'Failed to delete: ' + (err.error || 'Unknown error')
                      );
                      return;
                    }
                  } catch (e) {
                    alert(
                      'Error: ' +
                        (typeof e === 'object' && e !== null && 'message' in e
                          ? (e as any).message
                          : String(e))
                    );
                    return;
                  }
                  clearPersistentData();
                  loadProjectsFromAPI();
                  loadOrdersFromAPI();
                  loadEventsFromAPI();
                }
              }}
            >
              Clear & Reload
            </Button>
          )}
      </div>

      {/* Data Table */}
      <Card className='w-full'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            {isPDView ? (
              <>
                <FileText className='h-5 w-5' />
                PD Projects
              </>
            ) : isFabProView ? (
              <>
                <Package className='h-5 w-5' />
                Fab & Mfg Orders
              </>
            ) : (
              <>
                <Calendar className='h-5 w-5' />
                Events
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isPDView ? (
            <DataTable
              columns={pdColumnsWithHandlers}
              data={pdProjects}
              searchKey='projectName'
              searchPlaceholder='Search projects...'
            />
          ) : isFabProView ? (
            <DataTable
              columns={fabProColumnsWithHandlers}
              data={fabProOrders}
              searchKey='orderName'
              searchPlaceholder='Search orders...'
            />
          ) : (
            <DataTable
              columns={eventColumnsWithHandlers}
              data={events}
              searchKey='eventName'
              searchPlaceholder='Search events...'
            />
          )}
        </CardContent>
      </Card>

      {/* Form View Modal removed - now using dedicated page */}

      {/* Enhanced Status Update Modal */}
      <EnhancedStatusUpdateModal
        isOpen={showStatusModal}
        onClose={handleCloseStatusModal}
        currentStatus={mapOldStatusToNew(
          selectedStatusItem?.status || 'RFQ Submitted'
        )}
        projectId={selectedStatusItem?.id || ''}
        onStatusUpdate={(newStatus) =>
          handleStatusChange(mapNewStatusToOld(newStatus))
        }
        projectName={
          statusModalType === 'PD'
            ? (selectedStatusItem as PDProject)?.projectName || 'Project'
            : (selectedStatusItem as FabProOrder)?.orderName || 'Order'
        }
        userRole={user?.role}
      />

      {/* Support Dialog */}
      <SupportDialog
        open={showSupportDialog}
        onOpenChange={setShowSupportDialog}
        record={selectedSupportItem}
        type={supportDialogType}
      />

      {/* Parts details now handled by dedicated page */}
    </div>
  );
}
