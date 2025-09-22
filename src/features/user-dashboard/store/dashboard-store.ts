import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PDProject, FabProOrder, DashboardDataType } from '@/types/dashboard';

interface DashboardStore {
  pdProjects: PDProject[];
  fabProOrders: FabProOrder[];
  currentView: DashboardDataType;

  // Actions
  setCurrentView: (view: DashboardDataType) => void;
  addPDProject: (project: Omit<PDProject, 'id' | 'createdAt'>) => void;
  addFabProOrder: (order: Omit<FabProOrder, 'id' | 'createdAt'>) => void;
  clearAllData: () => void;
  clearPersistentData: () => void;

  // Helper methods
  getPDProjects: () => PDProject[];
  getFabProOrders: () => FabProOrder[];
}

// No sample data - tables will be empty until users add real projects/orders

export const useDashboardStore = create<DashboardStore>()(
  persist(
    (set, get) => ({
      pdProjects: [],
      fabProOrders: [],
      currentView: 'pd',

      setCurrentView: (view) => set({ currentView: view }),

      addPDProject: (projectData) => {
        const newProject: PDProject = {
          ...projectData,
          id: `pd-${Date.now()}`,
          createdAt: new Date().toISOString()
        };
        set((state) => ({
          pdProjects: [newProject, ...state.pdProjects]
        }));
      },

      addFabProOrder: (orderData) => {
        const newOrder: FabProOrder = {
          ...orderData,
          id: `fp-${Date.now()}`,
          createdAt: new Date().toISOString()
        };
        set((state) => ({
          fabProOrders: [newOrder, ...state.fabProOrders]
        }));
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
