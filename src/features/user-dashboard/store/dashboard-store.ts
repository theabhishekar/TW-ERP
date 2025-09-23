import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  PDProject,
  FabProOrder,
  DashboardDataType,
  ProjectStatus
} from '@/types/dashboard';
import { useTaskStore } from '@/features/kanban/utils/store';
import { dashboardToKanbanStatus } from '@/lib/status-sync';

interface DashboardStore {
  pdProjects: PDProject[];
  fabProOrders: FabProOrder[];
  currentView: DashboardDataType;

  // Actions
  setCurrentView: (view: DashboardDataType) => void;
  addPDProject: (
    project: Omit<PDProject, 'id' | 'createdAt' | 'status'>
  ) => void;
  addFabProOrder: (
    order: Omit<FabProOrder, 'id' | 'createdAt' | 'status'>
  ) => void;
  updatePDProjectStatus: (projectId: string, status: ProjectStatus) => void;
  updateFabProOrderStatus: (orderId: string, status: ProjectStatus) => void;
  clearAllData: () => void;
  clearPersistentData: () => void;

  // Helper methods
  getPDProjects: () => PDProject[];
  getFabProOrders: () => FabProOrder[];
}

// Helper functions to generate formatted IDs
const generatePDId = (existingProjects: PDProject[]): string => {
  const count = existingProjects.length + 1;
  const paddedCount = count.toString().padStart(4, '0');
  return `TW/PD/25-26/xx/#${paddedCount}`;
};

const generateFabProId = (existingOrders: FabProOrder[]): string => {
  const count = existingOrders.length + 1;
  const paddedCount = count.toString().padStart(4, '0');
  return `TW/FP/25-26/xy/#${paddedCount}`;
};

// No sample data - tables will be empty until users add real projects/orders

export const useDashboardStore = create<DashboardStore>()(
  persist(
    (set, get) => ({
      pdProjects: [],
      fabProOrders: [],
      currentView: 'pd',

      setCurrentView: (view) => set({ currentView: view }),

      addPDProject: (projectData) => {
        const state = get();
        const projectId = generatePDId(state.pdProjects);
        const newProject: PDProject = {
          ...projectData,
          id: `pd-${Date.now()}`,
          projectId: projectId,
          status: 'RFQ Submitted' as ProjectStatus,
          createdAt: new Date().toISOString()
        };
        
        // Add to dashboard
        set((state) => ({
          pdProjects: [newProject, ...state.pdProjects]
        }));

        // Sync with kanban store
        const kanbanStore = useTaskStore.getState();
        console.log('Adding PD project to kanban:', newProject.projectName, newProject.id);
        kanbanStore.addProjectTask(
          newProject.id,
          newProject.projectName,
          'PD',
          dashboardToKanbanStatus(newProject.status)
        );
      },

      addFabProOrder: (orderData) => {
        const state = get();
        const orderId = generateFabProId(state.fabProOrders);
        const newOrder: FabProOrder = {
          ...orderData,
          id: `fp-${Date.now()}`,
          orderId: orderId,
          status: 'RFQ Submitted' as ProjectStatus,
          createdAt: new Date().toISOString()
        };
        
        // Add to dashboard
        set((state) => ({
          fabProOrders: [newOrder, ...state.fabProOrders]
        }));

        // Sync with kanban store
        const kanbanStore = useTaskStore.getState();
        console.log('Adding Fab Pro order to kanban:', newOrder.orderName, newOrder.id);
        kanbanStore.addProjectTask(
          newOrder.id,
          newOrder.orderName,
          'FAB_PRO',
          dashboardToKanbanStatus(newOrder.status)
        );
      },

      updatePDProjectStatus: (projectId, status) => {
        set((state) => ({
          pdProjects: state.pdProjects.map((project) =>
            project.id === projectId ? { ...project, status } : project
          )
        }));

        // Sync with kanban store
        console.log('Updating PD project status in kanban:', projectId, status);
        const kanbanStore = useTaskStore.getState();
        kanbanStore.updateTaskStatus(projectId, dashboardToKanbanStatus(status));
      },

      updateFabProOrderStatus: (orderId, status) => {
        set((state) => ({
          fabProOrders: state.fabProOrders.map((order) =>
            order.id === orderId ? { ...order, status } : order
          )
        }));

        // Sync with kanban store
        console.log('Updating Fab Pro order status in kanban:', orderId, status);
        const kanbanStore = useTaskStore.getState();
        kanbanStore.updateTaskStatus(orderId, dashboardToKanbanStatus(status));
      },

      clearAllData: () =>
        set({
          pdProjects: [],
          fabProOrders: []
        }),

      // Force clear persistent storage
      clearPersistentData: () => {
        localStorage.removeItem('dashboard-storage');
        set({
          pdProjects: [],
          fabProOrders: [],
          currentView: 'pd'
        });
      },

      getPDProjects: () => get().pdProjects,
      getFabProOrders: () => get().fabProOrders
    }),
    {
      name: 'dashboard-storage'
    }
  )
);
