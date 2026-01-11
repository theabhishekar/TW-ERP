// @ts-nocheck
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
  teamMembers?: string;
  driveLink?: string;
  // Original form data for detailed view
  formData?: any;
}

export interface FabProPart {
  id: string;
  partName: string;
  quantity: string;
  materialType: string;
  customMaterialType?: string;
  materialGrade?: string;
  requiresQC?: string;
  processFlow: string;
  subProcess?: string;
  postProcessing?: string;
  qcNotes?: string;
  processSteps?: Array<{
    id: string;
    step: string;
  }>;
  files?: {
    advanced: File | null;
    drawing2d: File | null;
    engineeringDesign: File | null;
  };
  driveLinks?: {
    advanced: string[];
    drawing2d: string[];
    engineeringDesign: string[];
  };
  // Assembly component specific fields
  isAssemblyComponent?: boolean;
  itemNo?: string;
  categorySubAssembly?: string;
  partDescription?: string;
  modelNumber?: string;
  unitsForQty?: string;
  packagingRequirements?: string;
  specialCertifications?: string;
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
  // Assembly order flag
  isAssemblyOrder?: boolean;
  // Legacy fields for backward compatibility
  quantity?: string;
  materialType?: string;
  processFlow?: string;
  // Extended form data (can include any fields from the submitted form)
  [key: string]: any;
}

export interface Event {
  id: string;
  eventName: string;
  facilitySpace: string | null;
  facilityItems: any | null;
  testing: string | null;
  numberOfAttendees: number | null;
  date: string;
  time: string;
  createdAt: string;
  updatedAt: string;
}

export type DashboardDataType = 'pd' | 'fab-pro' | 'events';

export interface DashboardState {
  pdProjects: PDProject[];
  fabProOrders: FabProOrder[];
  events: Event[];
  currentView: DashboardDataType;
}
