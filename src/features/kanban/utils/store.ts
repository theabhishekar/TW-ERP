// @ts-nocheck
import { create } from 'zustand';
import { v4 as uuid } from 'uuid';
import { persist } from 'zustand/middleware';
import { UniqueIdentifier } from '@dnd-kit/core';
import { Column } from '../components/board-column';

export type Status =
  | 'RFQ_SUBMITTED'
  | 'QUOTE_SUBMITTED'
  | 'PAYMENT_PENDING'
  | 'FABRICATION'
  | 'COMPLETE'
  | 'CLOSED';

const defaultCols = [
  {
    id: 'RFQ_SUBMITTED' as const,
    title: 'RFQ Submitted'
  },
  {
    id: 'QUOTE_SUBMITTED' as const,
    title: 'Quote Submitted'
  },
  {
    id: 'PAYMENT_PENDING' as const,
    title: 'Payment Pending'
  },
  {
    id: 'FABRICATION' as const,
    title: 'Fabrication'
  },
  {
    id: 'COMPLETE' as const,
    title: 'Complete'
  },
  {
    id: 'CLOSED' as const,
    title: 'Closed'
  }
] satisfies Column[];

export type ColumnId = (typeof defaultCols)[number]['id'];

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: Status;
  category?: 'PD' | 'FAB_PRO';
  projectId?: string; // Add projectId to link with dashboard projects
  recordType?: 'project' | 'order'; // Add recordType to distinguish between projects and orders
  customerName?: string;
  organizationName?: string;
  createdAt?: string;
  updatedAt?: string;
  serviceType?: string;
  // Add parts information for FAB_PRO orders
  parts?: any[];
  isAssemblyOrder?: boolean;
};

export type State = {
  tasks: Task[];
  columns: Column[];
  draggedTask: string | null;
};

const initialTasks: Task[] = [
  {
    id: 'task1',
    status: 'RFQ_SUBMITTED',
    title: 'Project initiation and planning',
    category: 'PD'
  },
  {
    id: 'task2',
    status: 'QUOTE_SUBMITTED',
    title: 'Gather requirements from stakeholders',
    category: 'PD'
  },
  {
    id: 'task3',
    status: 'RFQ_SUBMITTED',
    title: 'Part fabrication planning',
    category: 'FAB_PRO'
  },
  {
    id: 'task4',
    status: 'FABRICATION',
    title: 'Assembly process design',
    category: 'FAB_PRO'
  }
];

export type Actions = {
  addTask: (
    title: string,
    description?: string,
    category?: 'PD' | 'FAB_PRO',
    projectId?: string
  ) => void;
  addCol: (title: string) => void;
  dragTask: (id: string | null) => void;
  removeTask: (title: string) => void;
  removeCol: (id: UniqueIdentifier) => void;
  setTasks: (updatedTask: Task[]) => void;
  setCols: (cols: Column[]) => void;
  updateCol: (id: UniqueIdentifier, newName: string) => void;
  updateTaskStatus: (projectId: string, newStatus: Status) => void;
  addProjectTask: (
    projectId: string,
    title: string,
    category: 'PD' | 'FAB_PRO',
    status: Status
  ) => void;
};

export const useTaskStore = create<State & Actions>()(
  persist(
    (set) => ({
      tasks: initialTasks,
      columns: defaultCols,
      draggedTask: null,
      addTask: (
        title: string,
        description?: string,
        category?: 'PD' | 'FAB_PRO',
        projectId?: string
      ) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              id: uuid(),
              title,
              description,
              status: 'RFQ_SUBMITTED',
              category,
              projectId
            }
          ]
        })),
      addProjectTask: (
        projectId: string,
        title: string,
        category: 'PD' | 'FAB_PRO',
        status: Status
      ) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            { id: uuid(), title, status, category, projectId }
          ]
        })),
      updateTaskStatus: (projectId: string, newStatus: Status) =>
        set((state) => ({
          tasks: state.tasks.map((task: any) =>
            task.projectId === projectId ? { ...task, status: newStatus } : task
          )
        })),
      updateCol: (id: UniqueIdentifier, newName: string) =>
        set((state) => ({
          columns: state.columns.map((col: any) =>
            col.id === id ? { ...col, title: newName } : col
          )
        })),
      addCol: (title: string) =>
        set((state) => ({
          columns: [
            ...state.columns,
            { title, id: state.columns.length ? title.toUpperCase() : 'TODO' }
          ]
        })),
      dragTask: (id: string | null) => set({ draggedTask: id }),
      removeTask: (id: string) =>
        set((state) => ({
          tasks: state.tasks.filter((task: any) => task.id !== id)
        })),
      removeCol: (id: UniqueIdentifier) =>
        set((state) => ({
          columns: state.columns.filter((col: any) => col.id !== id)
        })),
      setTasks: (newTasks: Task[]) => set({ tasks: newTasks }),
      setCols: (newCols: Column[]) => set({ columns: newCols })
    }),
    { name: 'task-store', skipHydration: true }
  )
);
