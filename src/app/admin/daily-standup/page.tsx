'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconChevronDown,
  IconChevronRight,
  IconUserCircle,
  IconSearch,
  IconFilter,
  IconX
} from '@tabler/icons-react';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';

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

// Color palette for avatars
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

const getInitials = (firstName: string | null, lastName: string | null) => {
  const first = firstName?.charAt(0) || '';
  const last = lastName?.charAt(0) || '';
  return (first + last).toUpperCase() || 'U';
};

const getColorForIndex = (index: number) => {
  return colors[index % colors.length];
};

export default function DailyStandupPage() {
  const router = useRouter();
  const [expandedDepartments, setExpandedDepartments] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date()
  );
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [allStandups, setAllStandups] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    dateFrom: new Date().toISOString().split('T')[0],
    dateTo: new Date().toISOString().split('T')[0],
    priority: 'all',
    status: 'all',
    user: 'all',
    department: 'all'
  });

  // Fetch current logged-in user
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          const userData = data.user || data;
          setCurrentUser(userData);
        }
      } catch (error) {
        console.error('Failed to fetch current user:', error);
      }
    };
    fetchCurrentUser();
  }, []);

  // Fetch internal users from database
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/admin/users/internal');
        if (response.ok) {
          const users = await response.json();

          // Group users by department
          const departmentMap: Record<string, Employee[]> = {};
          let globalIndex = 0;

          users.forEach((user: any) => {
            const dept = user.department || 'Unassigned';
            if (!departmentMap[dept]) {
              departmentMap[dept] = [];
            }

            departmentMap[dept].push({
              id: user.id,
              name:
                `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
                'Unknown',
              role: dept,
              initials: getInitials(user.firstName, user.lastName),
              color: getColorForIndex(globalIndex++)
            });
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
        }
      } catch (error) {
        console.error('Failed to fetch users:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Fetch all standups for selected date (for Manager/Admin consolidated view)
  useEffect(() => {
    const fetchAllStandups = async () => {
      if (!selectedDate) return;

      const dateStr = selectedDate.toISOString().split('T')[0];
      try {
        const response = await fetch(`/api/daily-standup?date=${dateStr}`);
        if (response.ok) {
          const data = await response.json();
          setAllStandups(data);
        }
      } catch (error) {
        console.error('Failed to fetch standups:', error);
      }
    };

    if (currentUser?.role === 'MANAGER' || currentUser?.role === 'ADMIN') {
      fetchAllStandups();
    }
  }, [selectedDate, currentUser]);

  const toggleDepartment = (deptId: string) => {
    setExpandedDepartments((prev) =>
      prev.includes(deptId)
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId]
    );
  };

  const handleEmployeeClick = (employee: Employee, department: Department) => {
    // Pass selected date to employee page
    const dateStr = selectedDate
      ? selectedDate.toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];
    router.push(`/admin/daily-standup/${employee.id}?date=${dateStr}`);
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

  // Get filtered tasks based on filters
  const filteredTasks = useMemo(() => {
    const tasks: Array<{
      task: any;
      standup: any;
      category: string;
    }> = [];

    allStandups.forEach((standup) => {
      // Filter by department
      if (
        filters.department !== 'all' &&
        standup.department !== filters.department
      ) {
        return;
      }

      // Filter by user
      if (
        filters.user !== 'all' &&
        standup.employeeIdentifier !== filters.user
      ) {
        return;
      }

      const categories = [
        { id: 'todo', tasks: Array.isArray(standup.toDo) ? standup.toDo : [] },
        {
          id: 'active',
          tasks: Array.isArray(standup.active) ? standup.active : []
        },
        {
          id: 'blocker',
          tasks: Array.isArray(standup.blocker) ? standup.blocker : []
        },
        { id: 'done', tasks: Array.isArray(standup.done) ? standup.done : [] }
      ];

      categories.forEach((cat) => {
        cat.tasks.forEach((task: any) => {
          // Filter by created date
          if (task.createdDate) {
            const taskDate = new Date(task.createdDate)
              .toISOString()
              .split('T')[0];
            if (taskDate < filters.dateFrom || taskDate > filters.dateTo) {
              return;
            }
          }

          // Filter by priority
          if (
            filters.priority !== 'all' &&
            task.priority !== filters.priority
          ) {
            return;
          }

          // Filter by status
          if (filters.status !== 'all' && task.status !== filters.status) {
            return;
          }

          // Filter by category if selected
          if (selectedCategory && cat.id !== selectedCategory) {
            return;
          }

          tasks.push({ task, standup, category: cat.id });
        });
      });
    });

    return tasks;
  }, [allStandups, filters, selectedCategory]);

  // Get unique users and departments for filter dropdowns
  const uniqueUsers = useMemo(() => {
    const users = new Set<string>();
    allStandups.forEach((standup) => {
      if (standup.employeeName && standup.employeeIdentifier) {
        users.add(`${standup.employeeIdentifier}|${standup.employeeName}`);
      }
    });
    return Array.from(users).map((u) => {
      const [id, name] = u.split('|');
      return { id, name };
    });
  }, [allStandups]);

  const uniqueDepartments = useMemo(() => {
    const depts = new Set<string>();
    allStandups.forEach((standup) => {
      if (standup.department) {
        depts.add(standup.department);
      }
    });
    return Array.from(depts);
  }, [allStandups]);

  const handleResetFilters = () => {
    const today = new Date().toISOString().split('T')[0];
    setFilters({
      dateFrom: today,
      dateTo: today,
      priority: 'all',
      status: 'all',
      user: 'all',
      department: 'all'
    });
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'todo':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'active':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'blocker':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'done':
        return 'bg-green-100 text-green-700 border-green-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'todo':
        return 'Enquiries';
      case 'active':
        return 'Active';
      case 'blocker':
        return 'Blocker';
      case 'done':
        return 'Done';
      default:
        return category;
    }
  };

  return (
    <div className='flex h-full flex-col'>
      {/* Header */}
      <div className='bg-background border-b px-8 py-6'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-semibold tracking-tight'>
              Daily Standup Meeting
            </h1>
            <p className='text-muted-foreground mt-1 text-sm'>
              Track meeting notes and action items across departments
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-auto px-8 py-6'>
        <div className='grid grid-cols-[300px_1fr] gap-6'>
          {/* Calendar Section - Left */}
          <div className='space-y-4'>
            <div className='bg-card rounded-lg border p-4'>
              <Calendar
                mode='single'
                selected={selectedDate}
                onSelect={setSelectedDate}
                className='rounded-md'
              />
            </div>

            {/* Consolidated View for Manager/Admin */}
            {(currentUser?.role === 'MANAGER' ||
              currentUser?.role === 'ADMIN') && (
              <div className='bg-card rounded-lg border p-4'>
                <div className='mb-3 flex items-center justify-between'>
                  <h3 className='text-sm font-semibold'>All Tasks</h3>
                  <Popover open={showFilters} onOpenChange={setShowFilters}>
                    <PopoverTrigger asChild>
                      <Button
                        size='sm'
                        variant='outline'
                        className='h-7 gap-1 text-xs'
                      >
                        <IconFilter className='h-3 w-3' />
                        Filters
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className='w-80' align='end'>
                      <div className='space-y-3'>
                        <div className='flex items-center justify-between'>
                          <h4 className='text-sm font-semibold'>Filters</h4>
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={handleResetFilters}
                            className='h-6 text-xs'
                          >
                            Reset
                          </Button>
                        </div>

                        {/* Date Range */}
                        <div>
                          <label className='mb-1.5 block text-xs font-medium'>
                            Created Date Range
                          </label>
                          <div className='grid grid-cols-2 gap-2'>
                            <Input
                              type='date'
                              value={filters.dateFrom}
                              onChange={(e) =>
                                setFilters({
                                  ...filters,
                                  dateFrom: e.target.value
                                })
                              }
                              className='h-8 text-xs'
                            />
                            <Input
                              type='date'
                              value={filters.dateTo}
                              onChange={(e) =>
                                setFilters({
                                  ...filters,
                                  dateTo: e.target.value
                                })
                              }
                              className='h-8 text-xs'
                            />
                          </div>
                        </div>

                        {/* Priority */}
                        <div>
                          <label className='mb-1.5 block text-xs font-medium'>
                            Priority
                          </label>
                          <Select
                            value={filters.priority}
                            onValueChange={(value) =>
                              setFilters({ ...filters, priority: value })
                            }
                          >
                            <SelectTrigger className='h-8 text-xs'>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='all'>
                                All Priorities
                              </SelectItem>
                              <SelectItem value='low'>Low</SelectItem>
                              <SelectItem value='medium'>Medium</SelectItem>
                              <SelectItem value='high'>High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Status */}
                        <div>
                          <label className='mb-1.5 block text-xs font-medium'>
                            Status
                          </label>
                          <Select
                            value={filters.status}
                            onValueChange={(value) =>
                              setFilters({ ...filters, status: value })
                            }
                          >
                            <SelectTrigger className='h-8 text-xs'>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='all'>All Statuses</SelectItem>
                              <SelectItem value='yet-to-start'>
                                Yet To Start
                              </SelectItem>
                              <SelectItem value='on-going'>On-Going</SelectItem>
                              <SelectItem value='completed'>
                                Completed
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Internal User */}
                        <div>
                          <label className='mb-1.5 block text-xs font-medium'>
                            Internal User
                          </label>
                          <Select
                            value={filters.user}
                            onValueChange={(value) =>
                              setFilters({ ...filters, user: value })
                            }
                          >
                            <SelectTrigger className='h-8 text-xs'>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='all'>All Users</SelectItem>
                              {uniqueUsers.map((user) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {user.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Department */}
                        <div>
                          <label className='mb-1.5 block text-xs font-medium'>
                            Department
                          </label>
                          <Select
                            value={filters.department}
                            onValueChange={(value) =>
                              setFilters({ ...filters, department: value })
                            }
                          >
                            <SelectTrigger className='h-8 text-xs'>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='all'>
                                All Departments
                              </SelectItem>
                              {uniqueDepartments.map((dept) => (
                                <SelectItem key={dept} value={dept}>
                                  {dept}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className='grid grid-cols-2 gap-2'>
                  <button
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === 'todo' ? null : 'todo'
                      )
                    }
                    className={`rounded px-3 py-2 text-xs font-medium transition-colors ${
                      selectedCategory === 'todo'
                        ? 'bg-yellow-400 text-white'
                        : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    }`}
                  >
                    Enquiries
                  </button>
                  <button
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === 'active' ? null : 'active'
                      )
                    }
                    className={`rounded px-3 py-2 text-xs font-medium transition-colors ${
                      selectedCategory === 'active'
                        ? 'bg-blue-500 text-white'
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    }`}
                  >
                    Active
                  </button>
                  <button
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === 'blocker' ? null : 'blocker'
                      )
                    }
                    className={`rounded px-3 py-2 text-xs font-medium transition-colors ${
                      selectedCategory === 'blocker'
                        ? 'bg-red-500 text-white'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    Blocker
                  </button>
                  <button
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === 'done' ? null : 'done'
                      )
                    }
                    className={`rounded px-3 py-2 text-xs font-medium transition-colors ${
                      selectedCategory === 'done'
                        ? 'bg-green-500 text-white'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    Done
                  </button>
                </div>

                {/* Display filtered tasks */}
                <div className='mt-4 max-h-[300px] space-y-2 overflow-auto'>
                  {filteredTasks.length > 0 ? (
                    filteredTasks.map(({ task, standup, category }) => (
                      <div
                        key={`${standup.id}-${task.id}`}
                        className='bg-muted/50 rounded border px-2 py-1.5 text-xs'
                      >
                        <div className='text-muted-foreground mb-1 text-[10px] font-semibold'>
                          {standup.employeeName || 'Unknown'} (
                          {standup.department})
                        </div>
                        <div className='mb-1 font-medium'>{task.title}</div>
                        <div className='flex flex-wrap gap-1.5 text-[10px]'>
                          <span
                            className={`rounded border px-1.5 py-0.5 ${
                              task.priority === 'high'
                                ? 'border-red-300 bg-red-100 text-red-700'
                                : task.priority === 'medium'
                                  ? 'border-yellow-300 bg-yellow-100 text-yellow-700'
                                  : 'border-green-300 bg-green-100 text-green-700'
                            }`}
                          >
                            {task.priority}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 ${
                              task.status === 'completed'
                                ? 'border-green-300 bg-green-100 text-green-700'
                                : task.status === 'on-going'
                                  ? 'border-blue-300 bg-blue-100 text-blue-700'
                                  : 'border-gray-300 bg-gray-100 text-gray-700'
                            }`}
                          >
                            {task.status === 'yet-to-start'
                              ? 'Yet to start'
                              : task.status === 'on-going'
                                ? 'On-going'
                                : 'Completed'}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 ${getCategoryColor(category)}`}
                          >
                            {getCategoryLabel(category)}
                          </span>
                          {task.createdDate && (
                            <span className='rounded border border-gray-300 bg-gray-100 px-1.5 py-0.5 text-gray-700'>
                              {new Date(task.createdDate).toLocaleDateString(
                                'en-GB',
                                {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric'
                                }
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className='text-muted-foreground py-6 text-center text-xs'>
                      {selectedCategory
                        ? `No tasks found matching the selected filters`
                        : 'Select a category above to view tasks'}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Departments Section - Right */}
          <div className='space-y-2'>
            <div className='mb-4 flex items-center gap-3'>
              <IconUserCircle className='text-muted-foreground h-5 w-5' />
              <h2 className='text-lg font-medium'>Departments</h2>
              <div className='relative max-w-sm flex-1'>
                <IconSearch className='text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2' />
                <Input
                  type='text'
                  placeholder='Search employees...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='h-9 pl-9'
                />
              </div>
            </div>

            {/* Search Results */}
            {searchQuery.trim() && (
              <div className='space-y-2'>
                {searchResults.length > 0 ? (
                  searchResults.map(({ department, employee }) => (
                    <button
                      key={`${department.id}-${employee.id}`}
                      onClick={() => handleEmployeeClick(employee, department)}
                      className='bg-card hover:bg-accent flex w-full items-center gap-4 rounded-lg border px-4 py-3 transition-colors'
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${employee.color} text-sm font-medium text-white`}
                      >
                        {employee.initials}
                      </div>
                      <div className='flex flex-col items-start'>
                        <span className='text-sm font-medium'>
                          {department.name} → {employee.name}
                        </span>
                        <span className='text-muted-foreground text-xs'>
                          {employee.role}
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className='text-muted-foreground py-8 text-center'>
                    No employees found matching "{searchQuery}"
                  </div>
                )}
              </div>
            )}

            {/* Department List */}
            {displayDepartments.map((department) => {
              const isExpanded = expandedDepartments.includes(department.id);

              return (
                <div
                  key={department.id}
                  className='bg-card overflow-hidden rounded-lg border'
                >
                  {/* Department Header */}
                  <button
                    onClick={() => toggleDepartment(department.id)}
                    className='hover:bg-accent flex w-full items-center justify-between p-4 transition-colors'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='flex items-center gap-2'>
                        {isExpanded ? (
                          <IconChevronDown className='h-4 w-4' />
                        ) : (
                          <IconChevronRight className='h-4 w-4' />
                        )}
                      </div>
                      <span className='text-base font-medium'>
                        {department.name}
                      </span>
                    </div>
                  </button>

                  {/* Department Employees */}
                  {isExpanded && (
                    <div className='bg-muted/30 border-t'>
                      {department.employees.map((employee) => (
                        <button
                          key={employee.id}
                          onClick={() =>
                            handleEmployeeClick(employee, department)
                          }
                          className='hover:bg-accent flex w-full items-center gap-4 border-b px-4 py-3 transition-colors last:border-b-0'
                        >
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full ${employee.color} text-sm font-medium text-white`}
                          >
                            {employee.initials}
                          </div>
                          <div className='flex flex-col items-start'>
                            <span className='text-sm font-medium'>
                              {employee.name}
                            </span>
                            <span className='text-muted-foreground text-xs'>
                              {employee.role}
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
    </div>
  );
}
