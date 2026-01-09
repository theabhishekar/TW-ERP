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
  IconPencil,
  IconX,
  IconCheck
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
import { toast } from 'sonner';

interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  status: 'yet-to-start' | 'on-going' | 'completed';
  createdDate?: string;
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

export default function EmployeeKanbanPage() {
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
    // Get date from URL or default to today
    const dateParam = searchParams.get('date');
    if (dateParam) {
      return dateParam;
    }
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Fetch current logged-in user
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          const userData = data.user || data; // Handle both response formats
          setCurrentUser(userData);

          // Determine if user can edit this kanban
          // Managers and Admins can edit everyone's kanban
          // Internal Users can only edit their own kanban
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

  // Fetch users from database
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/admin/users/internal');
        if (response.ok) {
          const users = await response.json();

          // Group users by department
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

            // Set current employee if this is the one we're viewing
            if (user.id === employeeId) {
              setEmployee(empData);
            }
          });

          // Convert to departments array
          const deptArray = Object.entries(departmentMap).map(
            ([name, employees]) => ({
              id: name.toLowerCase().replace(/\s+/g, '-'),
              name,
              count: employees.length,
              employees
            })
          );

          setDepartments(deptArray);

          // Find employee's department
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
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId]
    );
  };

  const handleEmployeeClick = (empId: string) => {
    // Pass the current selected date when navigating to another employee
    router.push(`/admin/daily-standup/${empId}?date=${selectedDate}`);
  };

  // Filter employees based on search query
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

  // Load standup data from database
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

          // Load tasks from database
          setColumns((prev) =>
            prev.map((col) => {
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
          // Reset columns if no data
          setColumns((prev) => prev.map((col) => ({ ...col, tasks: [] })));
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

  // Save standup data to database
  const saveStandupData = async () => {
    if (!employeeDepartment || !employee) {
      toast.error('Employee or department not found');
      return;
    }

    setIsSaving(true);
    try {
      const standupData = {
        date: selectedDate,
        department: employeeDepartment.name,
        employeeIdentifier: employeeId, // This is the key field that separates employees
        employeeName: employee.name,
        toDo: columns.find((c) => c.id === 'todo')?.tasks || [],
        active: columns.find((c) => c.id === 'active')?.tasks || [],
        blocker: columns.find((c) => c.id === 'blocker')?.tasks || [],
        done: columns.find((c) => c.id === 'done')?.tasks || []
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
        toast.success('Standup data saved successfully');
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
    columnId: string;
    taskId: string;
    title: string;
    priority: 'low' | 'medium' | 'high';
  } | null>(null);
  const isManager =
    currentUser?.role === 'MANAGER' || currentUser?.role === 'ADMIN';

  const handleAddTask = (columnId: string) => {
    if (!newTaskText.trim()) return;

    const today = new Date().toISOString().split('T')[0];

    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              tasks: [
                ...col.tasks,
                {
                  id: `task-${Date.now()}`,
                  title: newTaskText,
                  priority: newTaskPriority,
                  status: 'yet-to-start' as const,
                  createdDate: today
                }
              ]
            }
          : col
      )
    );
    setNewTaskText('');
    setNewTaskPriority('medium');
    setAddingTaskTo(null);
  };

  const handleCancelAddTask = () => {
    setNewTaskText('');
    setNewTaskPriority('medium');
    setAddingTaskTo(null);
  };

  const handleEditTask = (columnId: string, task: Task) => {
    setEditingTask({
      columnId,
      taskId: task.id,
      title: task.title,
      priority: task.priority
    });
  };

  const handleSaveEdit = () => {
    if (!editingTask || !editingTask.title.trim()) return;

    setColumns((prev) =>
      prev.map((col) =>
        col.id === editingTask.columnId
          ? {
              ...col,
              tasks: col.tasks.map((task) =>
                task.id === editingTask.taskId
                  ? {
                      ...task,
                      title: editingTask.title,
                      priority: editingTask.priority
                    }
                  : task
              )
            }
          : col
      )
    );
    setEditingTask(null);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
  };

  const handleDeleteTask = (columnId: string, taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              tasks: col.tasks.filter((task) => task.id !== taskId)
            }
          : col
      )
    );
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
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              tasks: col.tasks.map((task) =>
                task.id === taskId ? { ...task, status: newStatus } : task
              )
            }
          : col
      )
    );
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
            {canEdit && (
              <Button
                size='sm'
                className='bg-green-600 hover:bg-green-700'
                onClick={saveStandupData}
                disabled={isSaving || isLoading}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            )}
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
                {displayDepartments.map((department) => {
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
                          {department.employees.map((emp) => (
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
              {columns.map((column) => (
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
                      {column.tasks.map((task) => {
                        const isEditing =
                          editingTask?.taskId === task.id &&
                          editingTask?.columnId === column.id;

                        return (
                          <div
                            key={task.id}
                            className='bg-background rounded-lg border p-3 shadow-sm transition-shadow hover:shadow-md'
                          >
                            {isEditing ? (
                              // Edit Mode
                              <div className='space-y-3'>
                                <Textarea
                                  value={editingTask.title}
                                  onChange={(e) =>
                                    setEditingTask({
                                      ...editingTask,
                                      title: e.target.value
                                    })
                                  }
                                  className='min-h-[60px] resize-none text-sm'
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      e.preventDefault();
                                      handleSaveEdit();
                                    } else if (e.key === 'Escape') {
                                      handleCancelEdit();
                                    }
                                  }}
                                />
                                <div>
                                  <label className='text-muted-foreground mb-1 block text-xs'>
                                    Priority
                                  </label>
                                  <Select
                                    value={editingTask.priority}
                                    onValueChange={(
                                      value: 'low' | 'medium' | 'high'
                                    ) =>
                                      setEditingTask({
                                        ...editingTask,
                                        priority: value
                                      })
                                    }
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
                                    onClick={handleSaveEdit}
                                    className='flex-1 bg-green-600 hover:bg-green-700'
                                  >
                                    <IconCheck className='mr-1 h-3 w-3' />
                                    Save
                                  </Button>
                                  <Button
                                    size='sm'
                                    variant='outline'
                                    onClick={handleCancelEdit}
                                    className='flex-1'
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              // View Mode
                              <>
                                <div className='mb-3 flex items-start justify-between gap-2'>
                                  <p className='flex-1 text-sm break-words'>
                                    {task.title}
                                  </p>
                                  {isManager && (
                                    <div className='flex gap-1'>
                                      <button
                                        onClick={() =>
                                          handleEditTask(column.id, task)
                                        }
                                        className='text-muted-foreground rounded p-1 transition-colors hover:bg-blue-50 hover:text-blue-600'
                                        title='Edit task'
                                      >
                                        <IconPencil className='h-3.5 w-3.5' />
                                      </button>
                                      <button
                                        onClick={() =>
                                          handleDeleteTask(column.id, task.id)
                                        }
                                        className='text-muted-foreground rounded p-1 transition-colors hover:bg-red-50 hover:text-red-600'
                                        title='Delete task'
                                      >
                                        <IconX className='h-3.5 w-3.5' />
                                      </button>
                                    </div>
                                  )}
                                </div>
                                <div className='flex items-end gap-2'>
                                  <div className='flex-1'>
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
                              </>
                            )}
                          </div>
                        );
                      })}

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
