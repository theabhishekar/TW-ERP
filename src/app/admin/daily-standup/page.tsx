'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconChevronDown,
  IconChevronRight,
  IconUserCircle,
  IconSearch
} from '@tabler/icons-react';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';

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
          <div className='bg-card rounded-lg border p-4'>
            <Calendar
              mode='single'
              selected={selectedDate}
              onSelect={setSelectedDate}
              className='rounded-md'
            />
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
