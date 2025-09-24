export type ProjectStatus =
  | 'RFQ Submitted'
  | 'Quote Submitted'
  | 'Payment Pending'
  | 'Fabrication'
  | 'Complete'
  | 'Closed';

export interface PDProject {
  id: string;
  projectId: string;
  projectName: string;
  customerName: string;
  startDate: string;
  dueDate: string;
  createdAt: string;
  status: ProjectStatus;
  // Form submission data
  briefOverview?: string;
  applicationUseCase?: string;
  projectDuration?: string;
  organizationName?: string;
  // Original form data for detailed view
  formData?: any;
}

export interface FabProOrder {
  id: string;
  orderId: string;
  orderName: string;
  customerName: string;
  startDate: string;
  dueDate: string;
  createdAt: string;
  status: ProjectStatus;
  // Form submission data - basic fields
  quantity?: string;
  materialType?: string;
  processFlow?: string;
  // Extended form data (can include any fields from the submitted form)
  [key: string]: any;
}

export type DashboardDataType = 'pd' | 'fab-pro';

export interface DashboardState {
  pdProjects: PDProject[];
  fabProOrders: FabProOrder[];
  currentView: DashboardDataType;
}
