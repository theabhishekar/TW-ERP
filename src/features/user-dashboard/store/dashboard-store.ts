// @ts-nocheck
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  PDProject,
  FabProOrder,
  FabProPart,
  DashboardDataType,
  ProjectStatus,
  Event
} from '@/types/dashboard';
import { useTaskStore } from '@/features/kanban/utils/store';
import { dashboardToKanbanStatus } from '@/lib/status-sync';

interface DashboardStore {
  pdProjects: PDProject[];
  fabProOrders: FabProOrder[];
  events: Event[];
  currentView: DashboardDataType;
  isLoading: boolean;
  hasLocalUpdates: boolean;
  lastUpdateTimestamp: number | null;

  // Actions
  setCurrentView: (view: DashboardDataType) => void;
  loadProjectsFromAPI: () => Promise<void>;
  loadOrdersFromAPI: () => Promise<void>;
  loadEventsFromAPI: () => Promise<void>;
  setPDProjects: (projects: PDProject[]) => void;
  setFabProOrders: (orders: FabProOrder[]) => void;
  setEvents: (events: Event[]) => void;
  addPDProject: (
    project: Omit<PDProject, 'id' | 'createdAt' | 'status'>
  ) => void;
  addFabProOrder: (
    order: Omit<FabProOrder, 'id' | 'createdAt' | 'status'>
  ) => void;
  addFabProOrderWithParts: (
    orderName: string,
    parts: Omit<FabProPart, 'id'>[]
  ) => void;
  updatePDProjectStatus: (
    projectId: string,
    status: ProjectStatus
  ) => Promise<void>;
  updateFabProOrderStatus: (
    orderId: string,
    status: ProjectStatus
  ) => Promise<void>;
  clearAllData: () => void;
  clearPersistentData: () => void;

  // Helper methods
  getPDProjects: () => PDProject[];
  getFabProOrders: () => FabProOrder[];
  getEvents: () => Event[];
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
      events: [],
      currentView: 'pd',
      isLoading: false,
      hasLocalUpdates: false,
      lastUpdateTimestamp: null,

      setCurrentView: (view) => set({ currentView: view }),

      loadProjectsFromAPI: async () => {
        const state = get();
        // Don't override local data if there are recent updates (within 5 minutes)
        const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
        if (
          state.hasLocalUpdates &&
          state.lastUpdateTimestamp &&
          state.lastUpdateTimestamp > fiveMinutesAgo
        ) {
          console.log('Skipping API load due to recent local updates');
          return;
        }

        set({ isLoading: true });
        try {
          const response = await fetch('/api/user/projects');
          if (response.ok) {
            const data = await response.json();
            set({ pdProjects: data.projects, isLoading: false });
          } else {
            console.error('Failed to load projects from API');
            set({ isLoading: false });
          }
        } catch (error) {
          console.error('Error loading projects:', error);
          set({ isLoading: false });
        }
      },

      loadOrdersFromAPI: async () => {
        const state = get();
        // Don't override local data if there are pending updates
        if (state.hasLocalUpdates) {
          console.log('Skipping API load due to local updates');
          return;
        }

        set({ isLoading: true });
        try {
          const response = await fetch('/api/user/orders');
          if (response.ok) {
            const data = await response.json();
            set({ fabProOrders: data.orders, isLoading: false });
          } else {
            console.error('Failed to load orders from API');
            set({ isLoading: false });
          }
        } catch (error) {
          console.error('Error loading orders:', error);
          set({ isLoading: false });
        }
      },

      loadEventsFromAPI: async () => {
        set({ isLoading: true });
        try {
          const response = await fetch('/api/events');
          if (response.ok) {
            const data = await response.json();
            set({ events: data, isLoading: false });
          } else {
            console.error('Failed to load events from API');
            set({ isLoading: false });
          }
        } catch (error) {
          console.error('Error loading events:', error);
          set({ isLoading: false });
        }
      },

      setPDProjects: (projects) => set({ pdProjects: projects }),
      setFabProOrders: (orders) => set({ fabProOrders: orders }),
      setEvents: (events) => set({ events: events }),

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
        console.log(
          'Adding PD project to kanban:',
          newProject.projectName,
          newProject.id
        );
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
          orderName: (orderData as any).orderName || 'Untitled Order',
          customerName: (orderData as any).customerName || 'Unknown Customer',
          startDate:
            (orderData as any).startDate ||
            new Date().toISOString().split('T')[0],
          dueDate:
            (orderData as any).dueDate ||
            new Date().toISOString().split('T')[0],
          status: 'RFQ Submitted' as ProjectStatus,
          createdAt: new Date().toISOString(),
          parts: [] // Default empty parts array for backward compatibility
        };

        // Add to dashboard
        set((state) => ({
          fabProOrders: [newOrder, ...state.fabProOrders]
        }));

        // Sync with kanban store
        const kanbanStore = useTaskStore.getState();
        console.log(
          'Adding Fab Pro order to kanban:',
          newOrder.orderName,
          newOrder.id
        );
        kanbanStore.addProjectTask(
          newOrder.id,
          newOrder.orderName,
          'FAB_PRO',
          dashboardToKanbanStatus(newOrder.status)
        );
      },

      updatePDProjectStatus: async (projectId, status) => {
        console.log('🔥 updatePDProjectStatus called:', { projectId, status });

        // Update local state immediately for responsive UI
        set((state) => ({
          pdProjects: state.pdProjects.map((project: any) =>
            project.id === projectId ? { ...project, status } : project
          ),
          hasLocalUpdates: true,
          lastUpdateTimestamp: Date.now()
        }));

        // Sync with kanban store
        console.log('Updating PD project status in kanban:', projectId, status);
        const kanbanStore = useTaskStore.getState();
        kanbanStore.updateTaskStatus(
          projectId,
          dashboardToKanbanStatus(status)
        );

        // Persist to database via API
        try {
          const response = await fetch('/api/admin/status-update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              itemId: projectId,
              itemType: 'project',
              newStatus: status
            })
          });

          if (response.ok) {
            console.log(
              'PD project status updated in database:',
              projectId,
              status
            );
            // Clear the flags since we've synced with backend
            set((state) => ({
              ...state,
              hasLocalUpdates: false,
              lastUpdateTimestamp: null
            }));
          } else {
            console.error(
              'Failed to update PD project status in database:',
              response.status
            );
          }
        } catch (error) {
          console.error('Error updating PD project status in database:', error);
        }
      },

      updateFabProOrderStatus: async (orderId, status) => {
        // Update local state immediately for responsive UI
        set((state) => ({
          fabProOrders: state.fabProOrders.map((order: any) =>
            order.id === orderId ? { ...order, status } : order
          ),
          hasLocalUpdates: true,
          lastUpdateTimestamp: Date.now()
        }));

        // Sync with kanban store
        console.log(
          'Updating Fab Pro order status in kanban:',
          orderId,
          status
        );
        const kanbanStore = useTaskStore.getState();
        kanbanStore.updateTaskStatus(orderId, dashboardToKanbanStatus(status));

        // Persist to database via API
        try {
          const response = await fetch('/api/admin/status-update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              itemId: orderId,
              itemType: 'order',
              newStatus: status
            })
          });

          if (response.ok) {
            console.log(
              'Fab Pro order status updated in database:',
              orderId,
              status
            );
            // Clear the flags since we've synced with backend
            set((state) => ({
              ...state,
              hasLocalUpdates: false,
              lastUpdateTimestamp: null
            }));
          } else {
            console.error('Failed to update Fab Pro order status in database');
          }
        } catch (error) {
          console.error(
            'Error updating Fab Pro order status in database:',
            error
          );
        }
      },

      addFabProOrderWithParts: (orderName, parts) => {
        const state = get();
        const orderId = generateFabProId(state.fabProOrders);
        const partsWithIds: FabProPart[] = parts.map((part, index) => ({
          ...part,
          id: `part-${Date.now()}-${index}`
        }));

        const newOrder: FabProOrder = {
          id: `fp-${Date.now()}`,
          orderId: orderId,
          orderName,
          customerName: 'Customer',
          startDate: new Date().toISOString().split('T')[0],
          dueDate: (() => {
            const date = new Date();
            date.setMonth(date.getMonth() + 3);
            return date.toISOString().split('T')[0];
          })(),
          status: 'RFQ Submitted' as ProjectStatus,
          createdAt: new Date().toISOString(),
          parts: partsWithIds,
          // Legacy fields for backward compatibility
          quantity: partsWithIds
            .reduce((sum, part) => sum + parseInt(part.quantity || '0'), 0)
            .toString(),
          materialType: partsWithIds.map((p: any) => p.materialType).join(', '),
          processFlow: partsWithIds.map((p: any) => p.processFlow).join(', ')
        };

        // Add to dashboard
        set((state) => ({
          fabProOrders: [newOrder, ...state.fabProOrders]
        }));

        // Sync with kanban store
        const kanbanStore = useTaskStore.getState();
        console.log(
          'Adding Fab Pro order with parts to kanban:',
          newOrder.orderName,
          newOrder.id
        );
        kanbanStore.addProjectTask(
          newOrder.id,
          newOrder.orderName,
          'FAB_PRO',
          dashboardToKanbanStatus(newOrder.status)
        );
      },

      clearAllData: () =>
        set({
          pdProjects: [],
          fabProOrders: [],
          events: []
        }),

      // Force clear persistent storage
      clearPersistentData: () => {
        localStorage.removeItem('dashboard-storage');
        set({
          pdProjects: [],
          fabProOrders: [],
          events: [],
          currentView: 'pd',
          hasLocalUpdates: false,
          lastUpdateTimestamp: null
        });
      },

      getPDProjects: () => get().pdProjects,
      getFabProOrders: () => get().fabProOrders,
      getEvents: () => get().events
    }),
    {
      name: 'dashboard-storage',
      partialize: (state) => ({
        currentView: state.currentView,
        pdProjects: state.pdProjects,
        fabProOrders: state.fabProOrders,
        events: state.events,
        hasLocalUpdates: state.hasLocalUpdates,
        lastUpdateTimestamp: state.lastUpdateTimestamp
      })
    }
  )
);
