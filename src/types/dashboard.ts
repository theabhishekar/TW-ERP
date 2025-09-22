export interface PDProject {
  id: string;
  projectId: string;
  projectName: string;
  customerName: string;
  startDate: string;
  dueDate: string;
  createdAt: string;
}

export interface FabProOrder {
  id: string;
  orderId: string;
  orderName: string;
  customerName: string;
  startDate: string;
  dueDate: string;
  createdAt: string;
}

export type DashboardDataType = 'pd' | 'fab-pro';

export interface DashboardState {
  pdProjects: PDProject[];
  fabProOrders: FabProOrder[];
  currentView: DashboardDataType;
}
