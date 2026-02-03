// @ts-nocheck
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import {
  IconArrowLeft,
  IconCalendar,
  IconPlus,
  IconChevronDown,
  IconChevronRight,
  IconUserCircle,
  IconSearch,
  IconRefresh,
  IconEdit,
  IconTrash,
  IconCheck,
  IconX
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  status: 'yet-to-start' | 'on-going' | 'completed';
  createdDate?: string;
  history?: Array<{
    action: string;
    description: string;
    by: string;
    date: string;
  }>;
}

interface Column {
  id: string;
  title: string;
  color: string;
  tasks: Task[];
}

interface Employee {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
}

interface Department {
  id: string;
  name: string;
  count: number;
  employees: Employee[];
}

export default function DailyStandupClient() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const employeeId = params.userId as string;

  const [departments, setDepartments] = useState<Department[]>([]);
  const [employee, setEmployee] = useState<any>(null);
  const [employeeDepartment, setEmployeeDepartment] = useState<
    Department | undefined
  >(undefined);
  const [expandedDepartments, setExpandedDepartments] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [canEdit, setCanEdit] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => {
    const dateParam = searchParams.get('date');
    if (dateParam) {
      return dateParam;
    }
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          const userData = data.user || data;
          setCurrentUser(userData);
          const isManagerOrAdmin =
            userData.role === 'MANAGER' || userData.role === 'ADMIN';
          const isOwnKanban = userData.id === employeeId;
          setCanEdit(isManagerOrAdmin || isOwnKanban);
        }
      } catch (error) {
        console.error('Failed to fetch current user:', error);
      }
    };

    fetchCurrentUser();
  }, [employeeId]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/admin/users/internal');
        if (response.ok) {
          const users = await response.json();

          const departmentMap: Record<string, any[]> = {};
          const colors = [
            'bg-blue-500',
            'bg-purple-500',
            'bg-violet-500',
            'bg-indigo-500',
            'bg-blue-600',
            'bg-sky-500',
            'bg-cyan-500',
            'bg-amber-600',
            'bg-yellow-600',
            'bg-pink-500',
            'bg-rose-500',
            'bg-fuchsia-500',
            'bg-green-500',
            'bg-emerald-500',
            'bg-teal-500',
            'bg-orange-500',
            'bg-red-500'
          ];

          let globalIndex = 0;

          users.forEach((user: any) => {
            const dept = user.department || 'Unassigned';
            if (!departmentMap[dept]) {
              departmentMap[dept] = [];
            }

            const empData = {
              id: user.id,
              name:
                `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
                'Unknown',
              role: dept,
              initials:
                (
                  (user.firstName?.charAt(0) || '') +
                  (user.lastName?.charAt(0) || '')
                ).toUpperCase() || 'U',
              color: colors[globalIndex++ % colors.length]
            };

            departmentMap[dept].push(empData);

            if (user.id === employeeId) {
              setEmployee(empData);
            }
          });

          const deptArray = Object.entries(departmentMap).map(
            ([name, employees]) => ({
              id: name.toLowerCase().replace(/\s+/g, '-'),
              name,
              count: employees.length,
              employees
            })
          );

          setDepartments(deptArray);

          const empDept = deptArray.find((d) =>
            d.employees.some((e: any) => e.id === employeeId)
          );
          setEmployeeDepartment(empDept);
        }
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };

    fetchUsers();
  }, [employeeId]);

  const toggleDepartment = (deptId: string) => {
    setExpandedDepartments((prev) =>
      prev.includes(deptId)
        ? prev.filter((id: any) => id !== deptId)
        : [...prev, deptId]
    );
  };

  const handleEmployeeClick = (empId: string) => {
    router.push(`/admin/daily-standup/${empId}?date=${selectedDate}`);
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const results: Array<{ department: Department; employee: Employee }> = [];
    const query = searchQuery.toLowerCase();

    departments.forEach((department) => {
      department.employees.forEach((employee) => {
        if (employee.name.toLowerCase().includes(query)) {
          results.push({ department, employee });
        }
      });
    });

    return results;
  }, [searchQuery]);

  const displayDepartments = searchQuery.trim() ? [] : departments;

  const [columns, setColumns] = useState<Column[]>([
    {
      id: 'todo',
      title: 'Enquiries',
      color: 'bg-yellow-400',
      tasks: []
    },
    {
      id: 'active',
      title: 'Active',
      color: 'bg-blue-500',
      tasks: []
    },
    {
      id: 'blocker',
      title: 'Blocker',
      color: 'bg-red-500',
      tasks: []
    },
    {
      id: 'done',
      title: 'Done',
      color: 'bg-green-500',
      tasks: []
    }
  ]);

  const loadStandupData = async () => {
    if (!employeeId || !selectedDate) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/daily-standup?employeeIdentifier=${employeeId}&date=${selectedDate}`
      );

      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          const standup = data[0];

          setColumns((prev) =>
            prev.map((col: any) => {
              let tasks: Task[] = [];

              switch (col.id) {
                case 'todo':
                  tasks = Array.isArray(standup.toDo) ? standup.toDo : [];
                  break;
                case 'active':
                  tasks = Array.isArray(standup.active) ? standup.active : [];
                  break;
                case 'blocker':
                  tasks = Array.isArray(standup.blocker) ? standup.blocker : [];
                  break;
                case 'done':
                  tasks = Array.isArray(standup.done) ? standup.done : [];
                  break;
              }

              return { ...col, tasks };
            })
          );
        } else {
          setColumns((prev) => prev.map((col: any) => ({ ...col, tasks: [] })));
        }
      }
    } catch (error) {
      console.error('Failed to load standup data:', error);
      toast.error('Failed to load standup data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStandupData();
  }, [employeeId, selectedDate]);

  const saveStandupData = async (columnsToSave: Column[]) => {
    if (!employeeDepartment || !employee) {
      toast.error('Employee or department not found');
      return;
    }

    setIsSaving(true);
    try {
      const standupData = {
        date: selectedDate,
        department: employeeDepartment.name,
        employeeIdentifier: employeeId,
        employeeName: employee.name,
        toDo: columnsToSave.find((c) => c.id === 'todo')?.tasks || [],
        active: columnsToSave.find((c) => c.id === 'active')?.tasks || [],
        blocker: columnsToSave.find((c) => c.id === 'blocker')?.tasks || [],
        done: columnsToSave.find((c) => c.id === 'done')?.tasks || []
      };

      console.log('Saving standup data:', standupData);

      const response = await fetch('/api/daily-standup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(standupData)
      });

      if (response.ok) {
        toast.success('Standup data saved');
      } else {
        const errorData = await response
          .json()
          .catch(() => ({ error: 'Unknown error' }));
        console.error('API Error:', errorData);
        throw new Error(
          errorData.error || errorData.details || 'Failed to save'
        );
      }
    } catch (error: any) {
      console.error('Failed to save standup data:', error);
      toast.error(error.message || 'Failed to save standup data');
    } finally {
      setIsSaving(false);
    }
  };

  const [addingTaskTo, setAddingTaskTo] = useState<string | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<
    'low' | 'medium' | 'high'
  >('medium');
  const [editingTask, setEditingTask] = useState<{
    taskId: string;
    columnId: string;
  } | null>(null);
  const [editTaskText, setEditTaskText] = useState('');
  const [editTaskPriority, setEditTaskPriority] = useState<
    'low' | 'medium' | 'high'
  >('medium');
  const [selectedTaskForDetails, setSelectedTaskForDetails] =
    useState<Task | null>(null);

  const addToHistory = (
    task: Task,
    action: string,
    description: string
  ): Task => {
    const userName =
      currentUser?.firstName && currentUser?.lastName
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : currentUser?.email || 'Unknown';

    return {
      ...task,
      history: [
        ...(task.history || []),
        {
          action,
          description,
          by: userName,
          date: new Date().toISOString()
        }
      ]
    };
  };

  const handleAddTask = (columnId: string) => {
    if (!newTaskText.trim()) return;

    const today = new Date().toISOString().split('T')[0];
    const userName =
      currentUser?.firstName && currentUser?.lastName
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : currentUser?.email || 'Unknown';

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTaskText,
      priority: newTaskPriority,
      status: 'yet-to-start' as const,
      createdDate: today,
      history: [
        {
          action: 'created',
          description: 'Task created',
          by: userName,
          date: new Date().toISOString()
        }
      ]
    };

    const newColumns = columns.map((col: any) =>
      col.id === columnId
        ? {
            ...col,
            tasks: [...col.tasks, newTask]
          }
        : col
    );

    setColumns(newColumns);
    saveStandupData(newColumns);
    setNewTaskText('');
    setNewTaskPriority('medium');
    setAddingTaskTo(null);
  };

  const handleCancelAddTask = () => {
    setNewTaskText('');
    setNewTaskPriority('medium');
    setAddingTaskTo(null);
  };

  const handleDeleteTask = (taskId: string, columnId: string) => {
    if (!canEdit) return;

    const newColumns = columns.map((col: any) =>
      col.id === columnId
        ? {
            ...col,
            tasks: col.tasks.filter((task: any) => task.id !== taskId)
          }
        : col
    );

    setColumns(newColumns);
    saveStandupData(newColumns);
    toast.success('Task deleted');
  };

  const handleStartEditTask = (task: Task, columnId: string) => {
    if (!canEdit) return;

    setEditingTask({ taskId: task.id, columnId });
    setEditTaskText(task.title);
    setEditTaskPriority(task.priority);
  };

  const handleSaveEditTask = () => {
    if (!editingTask || !editTaskText.trim()) return;

    const newColumns = columns.map((col: any) =>
      col.id === editingTask.columnId
        ? {
            ...col,
            tasks: col.tasks.map((task: any) => {
              if (task.id === editingTask.taskId) {
                const updatedTask = {
                  ...task,
                  title: editTaskText,
                  priority: editTaskPriority
                };
                return addToHistory(
                  updatedTask,
                  'updated',
                  `Task details updated`
                );
              }
              return task;
            })
          }
        : col
    );

    setColumns(newColumns);
    saveStandupData(newColumns);
    setEditingTask(null);
    setEditTaskText('');
    setEditTaskPriority('medium');
    toast.success('Task updated');
  };

  const handleCancelEditTask = () => {
    setEditingTask(null);
    setEditTaskText('');
    setEditTaskPriority('medium');
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'low':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'high':
        return 'bg-red-100 text-red-700 border-red-300';
    }
  };

  const getPriorityLabel = (priority: 'low' | 'medium' | 'high') => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  const handleStatusChange = (
    taskId: string,
    columnId: string,
    newStatus: 'yet-to-start' | 'on-going' | 'completed'
  ) => {
    let newColumns = [...columns];

    // If marking as completed and not already in Done column, move to Done
    if (newStatus === 'completed' && columnId !== 'done') {
      const sourceCol = newColumns.find((c) => c.id === columnId);
      const task = sourceCol?.tasks.find((t) => t.id === taskId);

      if (task) {
        newColumns = newColumns.map((col) => {
          if (col.id === columnId) {
            return {
              ...col,
              tasks: col.tasks.filter((t) => t.id !== taskId)
            };
          }
          if (col.id === 'done') {
            const updatedTask = addToHistory(
              { ...task, status: newStatus },
              'status_changed',
              `Status changed to ${getStatusLabel(newStatus)}`
            );
            return {
              ...col,
              tasks: [...col.tasks, updatedTask]
            };
          }
          return col;
        });
      }
    }
    // If un-completing from Done column, move back to Active
    else if (newStatus !== 'completed' && columnId === 'done') {
      const sourceCol = newColumns.find((c) => c.id === 'done');
      const task = sourceCol?.tasks.find((t) => t.id === taskId);

      if (task) {
        newColumns = newColumns.map((col) => {
          if (col.id === 'done') {
            return {
              ...col,
              tasks: col.tasks.filter((t) => t.id !== taskId)
            };
          }
          if (col.id === 'active') {
            const updatedTask = addToHistory(
              { ...task, status: newStatus },
              'status_changed',
              `Status changed to ${getStatusLabel(newStatus)}`
            );
            return {
              ...col,
              tasks: [...col.tasks, updatedTask]
            };
          }
          return col;
        });
      }
    }
    // Otherwise just update status in place
    else {
      newColumns = newColumns.map((col: any) =>
        col.id === columnId
          ? {
              ...col,
              tasks: col.tasks.map((task: any) => {
                if (task.id === taskId) {
                  return addToHistory(
                    { ...task, status: newStatus },
                    'status_changed',
                    `Status changed to ${getStatusLabel(newStatus)}`
                  );
                }
                return task;
              })
            }
          : col
      );
    }

    setColumns(newColumns);
    saveStandupData(newColumns);
  };

  const getStatusColor = (
    status: 'yet-to-start' | 'on-going' | 'completed'
  ) => {
    switch (status) {
      case 'yet-to-start':
        return 'bg-gray-100 text-gray-700 border-gray-300';
      case 'on-going':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-300';
    }
  };

  const getStatusLabel = (
    status: 'yet-to-start' | 'on-going' | 'completed'
  ) => {
    switch (status) {
      case 'yet-to-start':
        return 'Yet To Start';
      case 'on-going':
        return 'On-Going';
      case 'completed':
        return 'Completed';
    }
  };

  return (
    <div className='flex h-full flex-col'>
      {/* Header */}
      <div className='bg-background border-b px-8 py-4'>
        <div className='mb-3 flex items-center gap-4'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => router.push('/admin/daily-standup')}
            className='flex items-center gap-2'
          >
            <IconArrowLeft className='h-4 w-4' />
          </Button>
        </div>

        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-semibold tracking-tight'>
              {employee?.name || 'Loading...'}
            </h1>
            <p className='text-muted-foreground text-sm'>
              {employee?.role || ''}
              {!canEdit && currentUser && (
                <span className='ml-2 font-medium text-amber-600'>
                  (View Only)
                </span>
              )}
            </p>
          </div>

          <div className='flex items-center gap-3'>
            <Input
              type='date'
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className='w-auto'
            />
            <Button
              size='sm'
              variant='outline'
              onClick={loadStandupData}
              disabled={isLoading}
              className='flex items-center gap-2'
            >
              <IconRefresh
                className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
            {/* Save Button Removed - Auto Save Enabled */}
          </div>
        </div>
      </div>

      {/* Content with Sidebar and Kanban Board */}
      <div className='flex-1 overflow-hidden'>
        <div className='flex h-full'>
          {/* Left Sidebar - Departments */}
          <div className='bg-background w-64 overflow-auto border-r'>
            <div className='p-6'>
              <div className='mb-4 flex items-center gap-2'>
                <IconUserCircle className='text-muted-foreground h-5 w-5' />
                <h2 className='text-lg font-medium'>Departments</h2>
              </div>

              <div className='relative mb-4'>
                <IconSearch className='text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2' />
                <Input
                  type='text'
                  placeholder='Search employees...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='h-9 pl-9'
                />
              </div>

              {/* Search Results */}
              {searchQuery.trim() && (
                <div className='mb-4 space-y-2'>
                  {searchResults.length > 0 ? (
                    searchResults.map(({ department, employee }) => (
                      <button
                        key={`${department.id}-${employee.id}`}
                        onClick={() => handleEmployeeClick(employee.id)}
                        className={`bg-card hover:bg-accent flex w-full items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
                          employee.id === employeeId ? 'bg-accent' : ''
                        }`}
                      >
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${employee.color} text-xs font-medium text-white`}
                        >
                          {employee.initials}
                        </div>
                        <div className='flex flex-col items-start'>
                          <span className='text-xs font-medium'>
                            {department.name} → {employee.name}
                          </span>
                          <span className='text-muted-foreground text-[10px]'>
                            {employee.role}
                          </span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className='text-muted-foreground py-4 text-center text-xs'>
                      No employees found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              )}

              {/* Department List */}
              <div className='space-y-2'>
                {displayDepartments.map((department: any) => {
                  const isExpanded = expandedDepartments.includes(
                    department.id
                  );

                  return (
                    <div
                      key={department.id}
                      className='bg-card overflow-hidden rounded-lg border'
                    >
                      {/* Department Header */}
                      <button
                        onClick={() => toggleDepartment(department.id)}
                        className='hover:bg-accent flex w-full items-center justify-between p-3 transition-colors'
                      >
                        <div className='flex items-center gap-2'>
                          {isExpanded ? (
                            <IconChevronDown className='h-4 w-4' />
                          ) : (
                            <IconChevronRight className='h-4 w-4' />
                          )}
                          <span className='text-sm font-medium'>
                            {department.name}
                          </span>
                        </div>
                      </button>

                      {/* Department Employees */}
                      {isExpanded && (
                        <div className='bg-muted/30 border-t'>
                          {department.employees.map((emp: any) => (
                            <button
                              key={emp.id}
                              onClick={() => handleEmployeeClick(emp.id)}
                              className={`hover:bg-accent flex w-full items-center gap-3 border-b px-3 py-2 transition-colors last:border-b-0 ${
                                emp.id === employeeId ? 'bg-accent' : ''
                              }`}
                            >
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-full ${emp.color} text-xs font-medium text-white`}
                              >
                                {emp.initials}
                              </div>
                              <div className='flex flex-col items-start'>
                                <span className='text-xs font-medium'>
                                  {emp.name}
                                </span>
                                <span className='text-muted-foreground text-[10px]'>
                                  {emp.role}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Content - Kanban Board */}
          <div className='flex-1 overflow-auto px-8 py-6'>
            <div className='grid h-full grid-cols-4 gap-4'>
              {columns.map((column: any) => (
                <div key={column.id} className='flex flex-col'>
                  {/* Column Header */}
                  <div
                    className={`${column.color} flex items-center justify-center rounded-t-lg px-4 py-3 font-medium text-white`}
                  >
                    {column.title}
                  </div>

                  {/* Column Content */}
                  <div className='bg-card min-h-[400px] flex-1 rounded-b-lg border border-t-0 p-4'>
                    <div className='space-y-3'>
                      {column.tasks.map((task: any) => (
                        <div
                          key={task.id}
                          className='bg-background rounded-lg border p-3 shadow-sm transition-shadow hover:shadow-md'
                        >
                          {editingTask?.taskId === task.id &&
                          editingTask?.columnId === column.id ? (
                            // Edit Mode
                            <div className='space-y-2'>
                              <Textarea
                                value={editTaskText}
                                onChange={(e) =>
                                  setEditTaskText(e.target.value)
                                }
                                placeholder='Enter task description...'
                                className='min-h-[60px] resize-none text-sm'
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSaveEditTask();
                                  } else if (e.key === 'Escape') {
                                    handleCancelEditTask();
                                  }
                                }}
                              />
                              <div>
                                <label className='text-muted-foreground mb-1 block text-xs'>
                                  Priority
                                </label>
                                <Select
                                  value={editTaskPriority}
                                  onValueChange={(
                                    value: 'low' | 'medium' | 'high'
                                  ) => setEditTaskPriority(value)}
                                >
                                  <SelectTrigger className='h-7 text-xs'>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value='low'>Low</SelectItem>
                                    <SelectItem value='medium'>
                                      Medium
                                    </SelectItem>
                                    <SelectItem value='high'>High</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className='flex gap-2'>
                                <Button
                                  size='sm'
                                  onClick={handleSaveEditTask}
                                  className='flex-1'
                                >
                                  <IconCheck className='mr-1 h-3 w-3' />
                                  Save
                                </Button>
                                <Button
                                  size='sm'
                                  variant='outline'
                                  onClick={handleCancelEditTask}
                                  className='flex-1'
                                >
                                  <IconX className='mr-1 h-3 w-3' />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            // View Mode
                            <div
                              className='cursor-pointer'
                              onClick={() => setSelectedTaskForDetails(task)}
                            >
                              <div className='mb-3 flex items-start justify-between gap-2'>
                                <p className='flex-1 text-sm break-words hover:underline'>
                                  {task.title}
                                </p>
                                {canEdit && (
                                  <div
                                    className='flex gap-1'
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      onClick={() =>
                                        handleStartEditTask(task, column.id)
                                      }
                                      className='rounded p-1 text-blue-600 transition-colors hover:bg-blue-100'
                                      title='Edit task'
                                    >
                                      <IconEdit className='h-3.5 w-3.5' />
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleDeleteTask(task.id, column.id)
                                      }
                                      className='rounded p-1 text-red-600 transition-colors hover:bg-red-100'
                                      title='Delete task'
                                    >
                                      <IconTrash className='h-3.5 w-3.5' />
                                    </button>
                                  </div>
                                )}
                              </div>
                              <div className='flex items-end gap-2'>
                                <div
                                  className='flex-1'
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <label className='text-muted-foreground mb-1 block text-xs'>
                                    Status
                                  </label>
                                  <Select
                                    value={task.status}
                                    onValueChange={(
                                      value:
                                        | 'yet-to-start'
                                        | 'on-going'
                                        | 'completed'
                                    ) =>
                                      handleStatusChange(
                                        task.id,
                                        column.id,
                                        value
                                      )
                                    }
                                    disabled={!canEdit}
                                  >
                                    <SelectTrigger
                                      className={`h-7 text-xs ${getStatusColor(task.status)}`}
                                    >
                                      <SelectValue>
                                        {getStatusLabel(task.status)}
                                      </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value='yet-to-start'>
                                        Yet To Start
                                      </SelectItem>
                                      <SelectItem value='on-going'>
                                        On-Going
                                      </SelectItem>
                                      <SelectItem value='completed'>
                                        Completed
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <span
                                  className={`flex h-7 items-center rounded border px-2 text-xs ${getPriorityColor(task.priority)}`}
                                >
                                  {getPriorityLabel(task.priority)}
                                </span>
                              </div>
                              {task.createdDate && (
                                <div className='mt-2'>
                                  <span className='inline-flex h-7 items-center rounded border border-gray-300 bg-gray-100 px-2 text-xs text-gray-700'>
                                    {new Date(
                                      task.createdDate
                                    ).toLocaleDateString('en-GB', {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric'
                                    })}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}

                      {selectedTaskForDetails && (
                        <Dialog
                          open={!!selectedTaskForDetails}
                          onOpenChange={(open) => {
                            if (!open) setSelectedTaskForDetails(null);
                          }}
                        >
                          <DialogContent className='!border-gray-200 !bg-white !text-black sm:max-w-[425px]'>
                            <DialogHeader>
                              <DialogTitle className='!text-black'>
                                Task Details
                              </DialogTitle>
                              <DialogDescription className='!text-gray-600'>
                                Detailed timeline and information for this task.
                              </DialogDescription>
                            </DialogHeader>
                            <div className='space-y-4'>
                              <div>
                                <h4 className='mb-1 text-sm font-medium !text-black'>
                                  Title
                                </h4>
                                <p className='text-sm font-medium !text-black'>
                                  {selectedTaskForDetails.title}
                                </p>
                              </div>
                              <div className='flex gap-4'>
                                <div>
                                  <h4 className='mb-1 text-sm font-medium !text-black'>
                                    Priority
                                  </h4>
                                  <span
                                    className={`inline-flex rounded border px-2 py-1 text-xs ${getPriorityColor(selectedTaskForDetails.priority)}`}
                                  >
                                    {getPriorityLabel(
                                      selectedTaskForDetails.priority
                                    )}
                                  </span>
                                </div>
                                <div>
                                  <h4 className='mb-1 text-sm font-medium !text-black'>
                                    Status
                                  </h4>
                                  <span
                                    className={`inline-flex rounded border px-2 py-1 text-xs ${getStatusColor(selectedTaskForDetails.status)}`}
                                  >
                                    {getStatusLabel(
                                      selectedTaskForDetails.status
                                    )}
                                  </span>
                                </div>
                              </div>

                              <Separator className='!bg-gray-200' />

                              <div>
                                <h4 className='mb-2 text-sm font-medium !text-black'>
                                  History
                                </h4>
                                <ScrollArea className='h-[200px] w-full rounded-md border !border-gray-200 !bg-white p-4'>
                                  <div className='relative ml-2 space-y-4 border-l !border-gray-200 pl-4'>
                                    {selectedTaskForDetails.history &&
                                    selectedTaskForDetails.history.length >
                                      0 ? (
                                      [...selectedTaskForDetails.history]
                                        .reverse()
                                        .map((event, index) => (
                                          <div
                                            key={index}
                                            className='relative text-xs'
                                          >
                                            <div className='bg-primary absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full border !border-white'></div>
                                            <p className='font-medium !text-black'>
                                              {event.description}
                                            </p>
                                            <p className='font-medium !text-black'>
                                              by {event.by}
                                            </p>
                                            <p className='text-[10px] !text-gray-500'>
                                              {new Date(
                                                event.date
                                              ).toLocaleString()}
                                            </p>
                                          </div>
                                        ))
                                    ) : (
                                      <div className='text-xs !text-gray-500'>
                                        No history available for this task.
                                      </div>
                                    )}
                                  </div>
                                </ScrollArea>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      {/* Add Task Button or Input */}
                      {canEdit &&
                        (addingTaskTo === column.id ? (
                          <div className='space-y-2'>
                            <Textarea
                              value={newTaskText}
                              onChange={(e) => setNewTaskText(e.target.value)}
                              placeholder='Enter task description...'
                              className='min-h-[80px] resize-none'
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  handleAddTask(column.id);
                                } else if (e.key === 'Escape') {
                                  handleCancelAddTask();
                                }
                              }}
                            />
                            <div className='space-y-2'>
                              <div>
                                <label className='text-muted-foreground mb-1 block text-xs'>
                                  Priority
                                </label>
                                <Select
                                  value={newTaskPriority}
                                  onValueChange={(
                                    value: 'low' | 'medium' | 'high'
                                  ) => setNewTaskPriority(value)}
                                >
                                  <SelectTrigger className='h-8'>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value='low'>Low</SelectItem>
                                    <SelectItem value='medium'>
                                      Medium
                                    </SelectItem>
                                    <SelectItem value='high'>High</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className='flex gap-2'>
                                <Button
                                  size='sm'
                                  onClick={() => handleAddTask(column.id)}
                                  className='flex-1'
                                >
                                  Add
                                </Button>
                                <Button
                                  size='sm'
                                  variant='outline'
                                  onClick={handleCancelAddTask}
                                  className='flex-1'
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setAddingTaskTo(column.id)}
                            className='hover:bg-accent text-muted-foreground hover:text-foreground flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 transition-colors'
                          >
                            <IconPlus className='h-4 w-4' />
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
