'use client';

import { useState, useMemo } from 'react';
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

export default function DailyStandupPage() {
  const [expandedDepartments, setExpandedDepartments] = useState<string[]>([]);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const toggleDepartment = (deptId: string) => {
    setExpandedDepartments((prev) =>
      prev.includes(deptId)
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId]
    );
  };

  const handleEmployeeClick = (employee: Employee, department: Department) => {
    router.push(`/admin/daily-standup/${employee.id}`);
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
              selected={date}
              onSelect={setDate}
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
