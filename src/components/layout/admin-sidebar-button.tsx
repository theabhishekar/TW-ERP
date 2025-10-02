'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import {
  Settings,
  Users,
  BarChart,
  Kanban,
  FileText,
  AlertCircle,
  Briefcase,
  UserCheck,
  Database,
  Zap
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface User {
  id: string;
  role: 'ADMIN' | 'MANAGER' | 'INTERNAL_USER' | 'CLIENT';
  firstName?: string;
  lastName?: string;
  email: string;
}

export function AdminSidebarButton() {
  const [user, setUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData.user);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    };

    fetchUser();
  }, []);

  // Only show for admin, manager, and internal users
  if (!user || !['ADMIN', 'MANAGER', 'INTERNAL_USER'].includes(user.role)) {
    return null;
  }

  const getRoleConfig = () => {
    switch (user.role) {
      case 'ADMIN':
        return {
          label: 'Admin',
          icon: Settings,
          color: 'bg-red-500',
          title: 'ADMIN PORTAL'
        };
      case 'MANAGER':
        return {
          label: 'Manager',
          icon: Briefcase,
          color: 'bg-blue-500',
          title: 'MANAGER PORTAL'
        };
      case 'INTERNAL_USER':
        return {
          label: 'Internal',
          icon: UserCheck,
          color: 'bg-green-500',
          title: 'INTERNAL PORTAL'
        };
      default:
        return {
          label: 'Admin',
          icon: Settings,
          color: 'bg-red-500',
          title: 'ADMIN PORTAL'
        };
    }
  };

  const menuItems = [
    {
      title: 'Dashboard',
      href: '/admin/dashboard',
      icon: BarChart,
      roles: ['ADMIN', 'MANAGER', 'INTERNAL_USER']
    },
    {
      title: 'User Management',
      href: '/admin/users',
      icon: Users,
      roles: ['ADMIN', 'MANAGER']
    },
    {
      title: 'Client Forms',
      href: '/internal/client-forms',
      icon: FileText,
      roles: ['ADMIN', 'MANAGER', 'INTERNAL_USER']
    },
    {
      title: 'Kanban',
      href: '/dashboard/kanban',
      icon: Kanban,
      roles: ['ADMIN', 'MANAGER', 'INTERNAL_USER']
    },
    {
      title: 'Super Kanban',
      href: '/admin/kanban',
      icon: Zap,
      roles: ['ADMIN', 'MANAGER', 'INTERNAL_USER']
    },
    {
      title: 'Support Requests',
      href: '/admin/support-requests',
      icon: AlertCircle,
      roles: ['ADMIN', 'MANAGER', 'INTERNAL_USER']
    },
    {
      title: 'Client Records',
      href: '/admin/client-records',
      icon: Database,
      roles: ['ADMIN', 'MANAGER', 'INTERNAL_USER']
    }
  ];

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user.role)
  );

  const roleConfig = getRoleConfig();
  const RoleIcon = roleConfig.icon;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant='outline' size='sm' className='flex items-center gap-2'>
          <RoleIcon className='h-4 w-4' />
          <span className='hidden sm:inline'>{roleConfig.label}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side='left' className='w-[300px] sm:w-[400px]'>
        <SheetHeader>
          <SheetTitle className='flex items-center gap-2'>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-md ${roleConfig.color}`}
            >
              <RoleIcon className='h-4 w-4 text-white' />
            </div>
            <div>
              <div className='font-semibold'>{roleConfig.title}</div>
              <div className='text-muted-foreground text-sm'>T-Works</div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className='mt-6 space-y-1'>
          <div className='text-muted-foreground px-3 py-2 text-xs font-semibold tracking-wider uppercase'>
            Overview
          </div>

          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`hover:bg-accent hover:text-accent-foreground flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <Icon className='h-4 w-4' />
                {item.title}
              </Link>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
