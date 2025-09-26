'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Package,
  BarChart3,
  Kanban,
  Lightbulb,
  Wrench
} from 'lucide-react';
import Link from 'next/link';
import { useDashboardStore } from '../store/dashboard-store';
import { DataTable } from './data-table';
import { createPDColumns } from './pd-columns';
import { createFabProColumns } from './fab-pro-columns';
import FormViewModal from '@/components/modal/form-view-modal';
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
  | 'DRAFT'
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

const mapOldStatusToNew = (oldStatus: ProjectStatus): PrismaProjectStatus => {
  switch (oldStatus) {
    case 'RFQ Submitted':
      return 'SUBMITTED';
    case 'Quote Submitted':
      return 'IN_REVIEW';
    case 'Payment Pending':
      return 'APPROVED';
    case 'Fabrication':
      return 'IN_PROGRESS';
    case 'Complete':
      return 'COMPLETED';
    case 'Closed':
      return 'COMPLETED';
    default:
      return 'SUBMITTED';
  }
};

const mapNewStatusToOld = (newStatus: PrismaProjectStatus): ProjectStatus => {
  switch (newStatus) {
    case 'DRAFT':
      return 'RFQ Submitted';
    case 'SUBMITTED':
      return 'RFQ Submitted';
    case 'IN_REVIEW':
      return 'Quote Submitted';
    case 'APPROVED':
      return 'Payment Pending';
    case 'IN_PROGRESS':
      return 'Fabrication';
    case 'COMPLETED':
      return 'Complete';
    case 'CANCELLED':
      return 'Closed';
    default:
      return 'RFQ Submitted';
  }
};

export default function DashboardTables() {
  const {
    pdProjects,
    fabProOrders,
    currentView,
    setCurrentView,
    clearPersistentData,
    updatePDProjectStatus,
    updateFabProOrderStatus,
    loadProjectsFromAPI,
    loadOrdersFromAPI,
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
  }, [loadProjectsFromAPI, loadOrdersFromAPI]);

  // Modal state
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedFormData, setSelectedFormData] = useState<
    PDProject | FabProOrder | null
  >(null);
  const [modalType, setModalType] = useState<'PD' | 'FAB_PRO'>('PD');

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
    setSelectedFormData(data);
    setModalType(type);
    setShowFormModal(true);
  };

  const handleCloseModal = () => {
    setShowFormModal(false);
    setSelectedFormData(null);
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

  const handleStatusChange = (newStatus: ProjectStatus) => {
    if (!selectedStatusItem) return;

    if (statusModalType === 'PD') {
      updatePDProjectStatus(selectedStatusItem.id, newStatus);
    } else {
      updateFabProOrderStatus(selectedStatusItem.id, newStatus);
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
    // Navigate to the parts details page
    window.location.href = `/dashboard/user-dashboard/orders/${order.id}/parts`;
  };

  // Removed parts modal handlers since we're using a dedicated page now

  const isPDView = currentView === 'pd';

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

  // Calculate stats
  const pdStats = {
    total: pdProjects.length
  };

  const fabProStats = {
    total: fabProOrders.length
  };

  const currentStats = isPDView ? pdStats : fabProStats;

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
            variant={!isPDView ? 'default' : 'outline'}
            onClick={() => handleViewChange('fab-pro')}
            className='flex items-center gap-2'
          >
            <Package className='h-4 w-4' />
            Fab & Pro Orders
            <Badge variant='secondary' className='ml-2'>
              {fabProOrders.length}
            </Badge>
          </Button>
        </div>

        <div className='flex items-center gap-2'>
          {user?.role === 'CLIENT' && (
            <Link href='/dashboard/kanban'>
              <Button variant='outline'>
                <Kanban className='mr-2 h-4 w-4' />
                Stages
              </Button>
            </Link>
          )}
          {/* Hide project buttons for disabled users */}
          {!user?.isDisabled && (
            <>
              <Link href='/dashboard/product-development'>
                <Button
                  variant='outline'
                  className='border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                >
                  <Lightbulb className='mr-2 h-4 w-4' />
                  Product Development
                </Button>
              </Link>
              <Link href='/dashboard/fab-pro'>
                <Button className='bg-green-600 hover:bg-green-700'>
                  <Wrench className='mr-2 h-4 w-4' />
                  Fab & Pro
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Clear button for testing - remove after production */}
        {(pdProjects.length > 0 || fabProOrders.length > 0) &&
          user?.role !== 'CLIENT' && (
            <Button
              variant='destructive'
              size='sm'
              onClick={() => {
                if (
                  confirm(
                    'Are you sure you want to clear all local data and reload from database?'
                  )
                ) {
                  clearPersistentData();
                  loadProjectsFromAPI();
                  loadOrdersFromAPI();
                }
              }}
            >
              Clear & Reload
            </Button>
          )}
      </div>

      {/* Stats Cards */}
      <div className='grid max-w-sm gap-4 md:grid-cols-1'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total {isPDView ? 'Projects' : 'Orders'}
            </CardTitle>
            <BarChart3 className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{currentStats.total}</div>
            <p className='text-muted-foreground text-xs'>
              {currentStats.total === 0
                ? `No ${isPDView ? 'projects' : 'orders'} yet`
                : `${isPDView ? 'Projects' : 'Orders'} created`}
            </p>
          </CardContent>
        </Card>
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
            ) : (
              <>
                <Package className='h-5 w-5' />
                Fab & Pro Orders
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
          ) : (
            <DataTable
              columns={fabProColumnsWithHandlers}
              data={fabProOrders}
              searchKey='orderName'
              searchPlaceholder='Search orders...'
            />
          )}
        </CardContent>
      </Card>

      {/* Form View Modal */}
      <FormViewModal
        isOpen={showFormModal}
        onClose={handleCloseModal}
        data={selectedFormData}
        type={modalType}
      />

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
