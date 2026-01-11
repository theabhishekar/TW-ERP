// @ts-nocheck
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Settings, Briefcase, UserCheck } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';

interface User {
  id: string;
  role: 'ADMIN' | 'MANAGER' | 'INTERNAL_USER' | 'CLIENT';
  firstName?: string;
  lastName?: string;
  email: string;
}

export function AdminSidebarButton() {
  const [user, setUser] = useState<User | null>(null);

  // Safely try to get sidebar context - it might not exist for CLIENT users
  let toggleSidebar: (() => void) | null = null;
  try {
    const sidebar = useSidebar();
    toggleSidebar = sidebar.toggleSidebar;
  } catch (error) {
    // Sidebar context doesn't exist (probably CLIENT user)
    console.debug('Sidebar context not available');
  }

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
          color: 'bg-red-500'
        };
      case 'MANAGER':
        return {
          label: 'Manager',
          icon: Briefcase,
          color: 'bg-blue-500'
        };
      case 'INTERNAL_USER':
        return {
          label: 'Internal',
          icon: UserCheck,
          color: 'bg-green-500'
        };
      default:
        return {
          label: 'Admin',
          icon: Settings,
          color: 'bg-red-500'
        };
    }
  };

  const roleConfig = getRoleConfig();
  const RoleIcon = roleConfig.icon;

  return (
    <Button
      variant='outline'
      size='sm'
      className='flex items-center gap-2'
      onClick={toggleSidebar || undefined}
    >
      <RoleIcon className='h-4 w-4' />
      <span className='hidden sm:inline'>{roleConfig.label}</span>
    </Button>
  );
}
