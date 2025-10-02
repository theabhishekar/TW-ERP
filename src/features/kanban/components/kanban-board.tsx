'use client';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Task, useTaskStore, Status, ColumnId } from '../utils/store';
import { hasDraggableData } from '../utils';
import {
  Announcements,
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  UniqueIdentifier,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent
} from '@dnd-kit/core';
import { SortableContext, arrayMove } from '@dnd-kit/sortable';
import type { Column } from './board-column';
import { BoardColumn, BoardContainer } from './board-column';
import NewSectionDialog from './new-section-dialog';
import { TaskCard } from './task-card';
import { useDashboardStore } from '@/features/user-dashboard/store/dashboard-store';
import { kanbanToDashboardStatus } from '@/lib/status-sync';
import { toast } from 'sonner';

interface KanbanBoardProps {
  viewType: 'PD' | 'FAB_PRO' | 'ALL';
  isReadOnly?: boolean;
  isAdminMode?: boolean;
}

export function KanbanBoard({
  viewType,
  isReadOnly = false,
  isAdminMode = false
}: KanbanBoardProps) {
  // const [columns, setColumns] = useState<Column[]>(defaultCols);
  const columns = useTaskStore((state) => state.columns);
  const setColumns = useTaskStore((state) => state.setCols);
  const { updatePDProjectStatus, updateFabProOrderStatus } =
    useDashboardStore();

  const pickedUpTaskColumn = useRef<ColumnId>('RFQ_SUBMITTED');
  const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);

  // const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const allTasks = useTaskStore((state) => state.tasks);
  const setTasks = useTaskStore((state) => state.setTasks);

  // Filter tasks based on viewType
  const tasks = allTasks.filter((task) => {
    // For admin 'ALL' view, show all tasks
    if (viewType === 'ALL') return true;
    // For specific views, filter by category
    return task.category === viewType || !task.category; // Show all if no category
  });
  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [isMounted, setIsMounted] = useState<Boolean>(false);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isLoadingUserData, setIsLoadingUserData] = useState(false);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: isReadOnly ? { distance: 999999 } : undefined
    }),
    useSensor(TouchSensor, {
      activationConstraint: isReadOnly ? { distance: 999999 } : undefined
    })
  );

  useEffect(() => {
    setIsMounted(true);
  }, [isMounted]);

  useEffect(() => {
    useTaskStore.persist.rehydrate();
  }, []);

  // Load real user data when in client mode (isReadOnly=true)
  useEffect(() => {
    const loadUserKanbanData = async () => {
      if (isReadOnly && !isAdminMode) {
        try {
          setIsLoadingUserData(true);
          console.log('Loading user kanban data for client...');
          const response = await fetch('/api/user/kanban');
          if (response.ok) {
            const data = await response.json();
            console.log('Loaded user kanban data:', data.tasks.length, 'tasks');
            setTasks(data.tasks);
          } else {
            console.error('Failed to load user kanban data');
            // Clear tasks if API fails
            setTasks([]);
          }
        } catch (error) {
          console.error('Error loading user kanban data:', error);
          // Clear tasks if error occurs
          setTasks([]);
        } finally {
          setIsLoadingUserData(false);
        }
      }
    };

    if (isMounted) {
      loadUserKanbanData();
    }
  }, [isMounted, isReadOnly, isAdminMode, setTasks]); // Removed dependency array so it reloads on every render for refresh

  // Helper function to sync kanban status changes back to dashboard or admin API
  const syncStatusToDashboard = async (task: Task, newStatus: Status) => {
    if (!task.projectId) return;

    console.log(
      'Syncing kanban status change:',
      task.projectId,
      newStatus,
      isAdminMode ? 'admin mode' : 'dashboard mode'
    );

    const dashboardStatus = kanbanToDashboardStatus(newStatus);

    try {
      if (isAdminMode) {
        // Use admin API for status updates
        const response = await fetch('/api/admin/kanban', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            projectId: task.projectId,
            newStatus: dashboardStatus,
            category: task.category,
            recordType: task.recordType
          })
        });

        if (!response.ok) {
          throw new Error('Failed to update status via admin API');
        }
      } else {
        // Use dashboard store for regular users
        if (task.category === 'PD') {
          await updatePDProjectStatus(task.projectId, dashboardStatus);
        } else if (task.category === 'FAB_PRO') {
          await updateFabProOrderStatus(task.projectId, dashboardStatus);
        }
      }
    } catch (error) {
      console.error('Error syncing status:', error);
      throw error; // Re-throw to handle in calling code
    }
  };

  if (!isMounted) return;

  function getDraggingTaskData(taskId: UniqueIdentifier, columnId: ColumnId) {
    const tasksInColumn = tasks.filter((task) => task.status === columnId);
    const taskPosition = tasksInColumn.findIndex((task) => task.id === taskId);
    const column = columns.find((col) => col.id === columnId);
    return {
      tasksInColumn,
      taskPosition,
      column
    };
  }

  const announcements: Announcements = {
    onDragStart({ active }) {
      if (!hasDraggableData(active)) return;
      if (active.data.current?.type === 'Column') {
        const startColumnIdx = columnsId.findIndex((id) => id === active.id);
        const startColumn = columns[startColumnIdx];
        return `Picked up Column ${startColumn?.title} at position: ${
          startColumnIdx + 1
        } of ${columnsId.length}`;
      } else if (active.data.current?.type === 'Task') {
        pickedUpTaskColumn.current = active.data.current.task.status;
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          active.id,
          pickedUpTaskColumn.current
        );
        return `Picked up Task ${active.data.current.task.title} at position: ${
          taskPosition + 1
        } of ${tasksInColumn.length} in column ${column?.title}`;
      }
    },
    onDragOver({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) return;

      if (
        active.data.current?.type === 'Column' &&
        over.data.current?.type === 'Column'
      ) {
        const overColumnIdx = columnsId.findIndex((id) => id === over.id);
        return `Column ${active.data.current.column.title} was moved over ${
          over.data.current.column.title
        } at position ${overColumnIdx + 1} of ${columnsId.length}`;
      } else if (
        active.data.current?.type === 'Task' &&
        over.data.current?.type === 'Task'
      ) {
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          over.id,
          over.data.current.task.status
        );
        if (over.data.current.task.status !== pickedUpTaskColumn.current) {
          return `Task ${
            active.data.current.task.title
          } was moved over column ${column?.title} in position ${
            taskPosition + 1
          } of ${tasksInColumn.length}`;
        }
        return `Task was moved over position ${taskPosition + 1} of ${
          tasksInColumn.length
        } in column ${column?.title}`;
      }
    },
    onDragEnd({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) {
        pickedUpTaskColumn.current = 'RFQ_SUBMITTED';
        return;
      }
      if (
        active.data.current?.type === 'Column' &&
        over.data.current?.type === 'Column'
      ) {
        const overColumnPosition = columnsId.findIndex((id) => id === over.id);

        return `Column ${
          active.data.current.column.title
        } was dropped into position ${overColumnPosition + 1} of ${
          columnsId.length
        }`;
      } else if (
        active.data.current?.type === 'Task' &&
        over.data.current?.type === 'Task'
      ) {
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          over.id,
          over.data.current.task.status
        );
        if (over.data.current.task.status !== pickedUpTaskColumn.current) {
          return `Task was dropped into column ${column?.title} in position ${
            taskPosition + 1
          } of ${tasksInColumn.length}`;
        }
        return `Task was dropped into position ${taskPosition + 1} of ${
          tasksInColumn.length
        } in column ${column?.title}`;
      }
      pickedUpTaskColumn.current = 'RFQ_SUBMITTED';
    },
    onDragCancel({ active }) {
      pickedUpTaskColumn.current = 'RFQ_SUBMITTED';
      if (!hasDraggableData(active)) return;
      return `Dragging ${active.data.current?.type} cancelled.`;
    }
  };

  return (
    <>
      {isLoadingUserData && isReadOnly && (
        <div className='flex h-64 items-center justify-center'>
          <div className='text-center'>
            <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent'></div>
            <p className='text-muted-foreground text-sm'>
              Loading your projects and orders...
            </p>
          </div>
        </div>
      )}

      {(!isLoadingUserData || !isReadOnly) && (
        <DndContext
          accessibility={{
            announcements
          }}
          sensors={sensors}
          onDragStart={isReadOnly ? undefined : onDragStart}
          onDragEnd={isReadOnly ? undefined : onDragEnd}
          onDragOver={isReadOnly ? undefined : onDragOver}
        >
          <BoardContainer>
            <SortableContext items={columnsId}>
              {columns?.map((col, index) => (
                <Fragment key={col.id}>
                  <BoardColumn
                    column={col}
                    tasks={tasks.filter((task) => task.status === col.id)}
                    isReadOnly={isReadOnly}
                  />
                  {index === columns?.length - 1 && !isReadOnly && (
                    <div className='w-[300px]'>
                      <NewSectionDialog />
                    </div>
                  )}
                </Fragment>
              ))}
              {!columns.length && !isReadOnly && <NewSectionDialog />}
            </SortableContext>
          </BoardContainer>

          {'document' in window &&
            createPortal(
              <DragOverlay>
                {activeColumn && (
                  <BoardColumn
                    isOverlay
                    column={activeColumn}
                    tasks={tasks.filter(
                      (task) => task.status === activeColumn.id
                    )}
                  />
                )}
                {activeTask && <TaskCard task={activeTask} isOverlay />}
              </DragOverlay>,
              document.body
            )}
        </DndContext>
      )}
    </>
  );

  function onDragStart(event: DragStartEvent) {
    if (!hasDraggableData(event.active)) return;
    const data = event.active.data.current;
    if (data?.type === 'Column') {
      setActiveColumn(data.column);
      return;
    }

    if (data?.type === 'Task') {
      setActiveTask(data.task);
      return;
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveColumn(null);
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (!hasDraggableData(active)) return;

    const activeData = active.data.current;

    if (activeId === overId) return;

    const isActiveAColumn = activeData?.type === 'Column';
    if (!isActiveAColumn) return;

    const activeColumnIndex = columns.findIndex((col) => col.id === activeId);

    const overColumnIndex = columns.findIndex((col) => col.id === overId);

    setColumns(arrayMove(columns, activeColumnIndex, overColumnIndex));
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    if (!hasDraggableData(active) || !hasDraggableData(over)) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    const isActiveATask = activeData?.type === 'Task';
    const isOverATask = activeData?.type === 'Task';

    if (!isActiveATask) return;

    // Im dropping a Task over another Task
    if (isActiveATask && isOverATask) {
      const activeIndex = tasks.findIndex((t) => t.id === activeId);
      const overIndex = tasks.findIndex((t) => t.id === overId);
      const activeTask = tasks[activeIndex];
      const overTask = tasks[overIndex];
      if (activeTask && overTask && activeTask.status !== overTask.status) {
        const newStatus = overTask.status;
        activeTask.status = newStatus;

        // Sync status change with error handling
        syncStatusToDashboard(activeTask, newStatus)
          .then(() => {
            if (isAdminMode) {
              toast.success(
                `Status updated to ${kanbanToDashboardStatus(newStatus)}`
              );
            }
          })
          .catch((error) => {
            console.error('Error updating status:', error);
            if (isAdminMode) {
              toast.error('Failed to update status');
            }
            // Optionally revert the change
            activeTask.status = pickedUpTaskColumn.current;
          });

        setTasks(arrayMove(tasks, activeIndex, overIndex - 1));
      }

      setTasks(arrayMove(tasks, activeIndex, overIndex));
    }

    const isOverAColumn = overData?.type === 'Column';

    // Im dropping a Task over a column
    if (isActiveATask && isOverAColumn) {
      const activeIndex = tasks.findIndex((t) => t.id === activeId);
      const activeTask = tasks[activeIndex];
      if (activeTask) {
        const newStatus = overId as ColumnId;
        activeTask.status = newStatus;

        // Sync status change with error handling
        syncStatusToDashboard(activeTask, newStatus)
          .then(() => {
            if (isAdminMode) {
              toast.success(
                `Status updated to ${kanbanToDashboardStatus(newStatus)}`
              );
            }
          })
          .catch((error) => {
            console.error('Error updating status:', error);
            if (isAdminMode) {
              toast.error('Failed to update status');
            }
          });

        setTasks(arrayMove(tasks, activeIndex, activeIndex));
      }
    }
  }
}
