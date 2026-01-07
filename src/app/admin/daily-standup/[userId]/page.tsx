'use client';

import { useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  IconArrowLeft,
  IconCalendar,
  IconPlus,
  IconChevronDown,
  IconChevronRight,
  IconUserCircle,
  IconSearch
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

interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  status: 'yet-to-start' | 'on-going' | 'completed';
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

// Mock employee data
const employees = [
  { id: '1', name: 'Pranav', role: 'ARP' },
  { id: '2', name: 'Chenniah', role: 'Laser' },
  { id: '3', name: 'Madhu', role: 'Metal' },
  { id: '4', name: 'Prasad (Welder)', role: 'Metal' },
  { id: '5', name: 'Mahesh', role: 'Metal' },
  { id: '6', name: 'Prasad', role: 'Metal' },
  { id: '7', name: 'Pratima', role: 'Metal' },
  { id: '8', name: 'Raj', role: 'Wood' },
  { id: '9', name: 'Naveen', role: 'Wood' },
  { id: '10', name: 'Madhuri', role: 'Textile' },
  { id: '11', name: 'Adlin Minz', role: 'Ceramics' },
  { id: '12', name: 'Sai Charan', role: '3DP' },
  { id: '13', name: 'Karthikeyan', role: 'PCB' },
  { id: '14', name: 'Zeenath', role: 'PCB' },
  { id: '15', name: 'Lokesh', role: 'Sensor Lab' },
  { id: '16', name: 'Syed', role: 'Electronics Lab' },
  { id: '17', name: 'Sravani', role: 'Electronics Lab' }
];

const departments: Department[] = [
  {
    id: 'arp',
    name: 'ARP',
    count: 1,
    employees: [
      {
        id: '1',
        name: 'Pranav',
        role: 'ARP',
        initials: 'P',
        color: 'bg-blue-500'
      }
    ]
  },
  {
    id: 'laser',
    name: 'Laser',
    count: 1,
    employees: [
      {
        id: '2',
        name: 'Chenniah',
        role: 'Laser',
        initials: 'C',
        color: 'bg-purple-500'
      }
    ]
  },
  {
    id: 'metal',
    name: 'Metal',
    count: 5,
    employees: [
      {
        id: '3',
        name: 'Madhu',
        role: 'Metal',
        initials: 'M',
        color: 'bg-violet-500'
      },
      {
        id: '4',
        name: 'Prasad (Welder)',
        role: 'Metal',
        initials: 'PW',
        color: 'bg-indigo-500'
      },
      {
        id: '5',
        name: 'Mahesh',
        role: 'Metal',
        initials: 'MA',
        color: 'bg-blue-600'
      },
      {
        id: '6',
        name: 'Prasad',
        role: 'Metal',
        initials: 'P',
        color: 'bg-sky-500'
      },
      {
        id: '7',
        name: 'Pratima',
        role: 'Metal',
        initials: 'PR',
        color: 'bg-cyan-500'
      }
    ]
  },
  {
    id: 'wood',
    name: 'Wood',
    count: 2,
    employees: [
      {
        id: '8',
        name: 'Raj',
        role: 'Wood',
        initials: 'R',
        color: 'bg-amber-600'
      },
      {
        id: '9',
        name: 'Naveen',
        role: 'Wood',
        initials: 'N',
        color: 'bg-yellow-600'
      }
    ]
  },
  {
    id: 'textile',
    name: 'Textile',
    count: 1,
    employees: [
      {
        id: '10',
        name: 'Madhuri',
        role: 'Textile',
        initials: 'M',
        color: 'bg-pink-500'
      }
    ]
  },
  {
    id: 'ceramics',
    name: 'Ceramics',
    count: 1,
    employees: [
      {
        id: '11',
        name: 'Adlin Minz',
        role: 'Ceramics',
        initials: 'AM',
        color: 'bg-rose-500'
      }
    ]
  },
  {
    id: '3dp',
    name: '3DP',
    count: 1,
    employees: [
      {
        id: '12',
        name: 'Sai Charan',
        role: '3DP',
        initials: 'SC',
        color: 'bg-fuchsia-500'
      }
    ]
  },
  {
    id: 'pcb',
    name: 'PCB',
    count: 2,
    employees: [
      {
        id: '13',
        name: 'Karthikeyan',
        role: 'PCB',
        initials: 'K',
        color: 'bg-green-500'
      },
      {
        id: '14',
        name: 'Zeenath',
        role: 'PCB',
        initials: 'Z',
        color: 'bg-emerald-500'
      }
    ]
  },
  {
    id: 'sensor-lab',
    name: 'Sensor Lab',
    count: 1,
    employees: [
      {
        id: '15',
        name: 'Lokesh',
        role: 'Sensor Lab',
        initials: 'L',
        color: 'bg-teal-500'
      }
    ]
  },
  {
    id: 'electronics-lab',
    name: 'Electronics Lab',
    count: 2,
    employees: [
      {
        id: '16',
        name: 'Syed',
        role: 'Electronics Lab',
        initials: 'S',
        color: 'bg-orange-500'
      },
      {
        id: '17',
        name: 'Sravani',
        role: 'Electronics Lab',
        initials: 'SR',
        color: 'bg-red-500'
      }
    ]
  }
];

export default function EmployeeKanbanPage() {
  const router = useRouter();
  const params = useParams();
  const employeeId = params.userId as string;

  const employee = employees.find((e) => e.id === employeeId) || employees[0];
  const [expandedDepartments, setExpandedDepartments] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleDepartment = (deptId: string) => {
    setExpandedDepartments((prev) =>
      prev.includes(deptId)
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId]
    );
  };

  const handleEmployeeClick = (empId: string) => {
    router.push(`/admin/daily-standup/${empId}`);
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
      title: 'To do',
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

  const [selectedDate] = useState('Mon, Jan 5');
  const [addingTaskTo, setAddingTaskTo] = useState<string | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<
    'low' | 'medium' | 'high'
  >('medium');

  const handleAddTask = (columnId: string) => {
    if (!newTaskText.trim()) return;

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
                  status: 'yet-to-start' as const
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
              {employee.name}
            </h1>
            <p className='text-muted-foreground text-sm'>{employee.role}</p>
          </div>

          <div className='flex items-center gap-3'>
            <Button
              variant='outline'
              size='sm'
              className='flex items-center gap-2'
            >
              <IconCalendar className='h-4 w-4' />
              {selectedDate}
              <IconArrowLeft className='h-3 w-3 rotate-90' />
            </Button>
            <Button size='sm' className='bg-green-600 hover:bg-green-700'>
              Done
            </Button>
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
                      {column.tasks.map((task) => (
                        <div
                          key={task.id}
                          className='bg-background rounded-lg border p-3 shadow-sm transition-shadow hover:shadow-md'
                        >
                          <p className='mb-3 text-sm break-words'>
                            {task.title}
                          </p>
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
                                  handleStatusChange(task.id, column.id, value)
                                }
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
                        </div>
                      ))}

                      {/* Add Task Button or Input */}
                      {addingTaskTo === column.id ? (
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
                                  <SelectItem value='medium'>Medium</SelectItem>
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
                      )}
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
