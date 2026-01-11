// @ts-nocheck
import { ProjectStatus } from '@/types/dashboard';
import { Status } from '@/features/kanban/utils/store';

// Mapping between dashboard status and kanban status
export const dashboardToKanbanStatus = (dashboardStatus: ProjectStatus): Status => {
  switch (dashboardStatus) {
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

export const kanbanToDashboardStatus = (kanbanStatus: Status): ProjectStatus => {
  switch (kanbanStatus) {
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