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

export interface FabProPart {
  id: string;
  partName: string;
  quantity: string;
  materialType: string;
  materialGrade: string;
  requiresQC: string;
  processFlow: string;
  subProcess: string;
  postProcessing: string;
  qcNotes: string;
  processSteps: Array<{
    id: string;
    step: string;
  }>;
  files?: {
    advanced: File | null;
    drawing2d: File | null;
    engineeringDesign: File | null;
  };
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
  // Multiple parts support
  parts: FabProPart[];
  // Legacy fields for backward compatibility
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
