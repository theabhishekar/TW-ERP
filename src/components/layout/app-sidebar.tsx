// @ts-nocheck
'use client';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { navItems } from '@/constants/data';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useState, useEffect } from 'react';
import {
  IconBell,
  IconChevronRight,
  IconChevronsDown,
  IconCreditCard,
  IconLogout,
  IconPhotoUp,
  IconUserCircle
} from '@tabler/icons-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as React from 'react';
import { Icons } from '../icons';
import { OrgSwitcher } from '../org-switcher';
import { ClientOnly } from '@/components/client-only';
export const company = {
  name: 'Acme Inc',
  logo: IconPhotoUp,
  plan: 'Enterprise'
};

const tenants = [
  { id: '1', name: 'Acme Inc' },
  { id: '2', name: 'Beta Corp' },
  { id: '3', name: 'Gamma Ltd' }
];

export default function AppSidebar() {
  const pathname = usePathname();
  const { isOpen } = useMediaQuery();
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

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
  const handleSwitchTenant = (_tenantId: string) => {
    // Tenant switching functionality would be implemented here
  };

  const activeTenant = tenants[0];

  React.useEffect(() => {
    // Side effects based on sidebar state changes
  }, [isOpen]);

  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader>
        <OrgSwitcher
          tenants={tenants}
          defaultTenant={activeTenant}
          onTenantSwitch={handleSwitchTenant}
        />
      </SidebarHeader>
      <SidebarContent className='overflow-x-hidden'>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <ClientOnly>
            <SidebarMenu>
              {navItems
                .filter((item: any) => {
                  // Hide items marked as hidden
                  if (item.hidden) {
                    return false;
                  }

                  // Hide "Start journey" for disabled users
                  if (
                    user?.status !== 'ACTIVE' &&
                    item.title === 'Start journey'
                  ) {
                    return false;
                  }

                  // For CLIENT users: hide Dashboard, Product, Kanban, and Support (Support will be floating button)
                  if (user?.role === 'CLIENT') {
                    return ![
                      'Dashboard',
                      'Product',
                      'Kanban',
                      'Support'
                    ].includes(item.title);
                  }
                  // For ADMIN, MANAGER, and INTERNAL_USER: hide Dashboard and Product
                  if (
                    ['ADMIN', 'MANAGER', 'INTERNAL_USER'].includes(user?.role)
                  ) {
                    return !['Dashboard', 'Product'].includes(item.title);
                  }
                  // For non-CLIENT users: hide client-only items like Support
                  if (user?.role !== 'CLIENT' && item.clientOnly) {
                    return false;
                  }
                  return true;
                })
                .map((item: any) => {
                  const Icon = item.icon ? Icons[item.icon] : Icons.logo;
                  return item?.items && item?.items?.length > 0 ? (
                    <Collapsible
                      key={item.title}
                      asChild
                      defaultOpen={item.isActive}
                      className='group/collapsible'
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            tooltip={item.title}
                            isActive={pathname === item.url}
                          >
                            {item.icon && <Icon />}
                            <span>{item.title}</span>
                            <IconChevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items
                              ?.filter((subItem: any) => {
                                // Hide admin-only items from clients
                                if (
                                  user?.role === 'CLIENT' &&
                                  subItem.adminOnly
                                ) {
                                  return false;
                                }
                                return true;
                              })
                              .map((subItem: any) => (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={pathname === subItem.url}
                                  >
                                    <Link href={subItem.url}>
                                      <span>{subItem.title}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  ) : (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        isActive={pathname === item.url}
                      >
                        <Link href={item.url}>
                          <Icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
            </SidebarMenu>
          </ClientOnly>
        </SidebarGroup>

        {/* Admin and Manager section */}
        {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='Internal Dashboard'
                  isActive={pathname.startsWith('/internal/dashboard')}
                >
                  <Link href='/internal/dashboard'>
                    <Icons.dashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='Client Forms'
                  isActive={pathname.startsWith('/internal/client-forms')}
                >
                  <Link href='/internal/client-forms'>
                    <Icons.post />
                    <span>Client Forms</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='User Management'
                  isActive={pathname.startsWith('/admin/users')}
                >
                  <Link href='/admin/users'>
                    <IconUserCircle />
                    <span>User Management</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='Support Requests'
                  isActive={pathname.startsWith('/admin/support-request')}
                >
                  <Link href='/admin/support-request'>
                    <IconBell />
                    <span>Support Request</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='Client Records'
                  isActive={pathname.startsWith('/admin/client-records')}
                >
                  <Link href='/admin/client-records'>
                    <Icons.user />
                    <span>Client Records</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='Super Kanban'
                  isActive={pathname.startsWith('/dashboard/admin-kanban')}
                >
                  <Link href='/dashboard/admin-kanban'>
                    <Icons.kanban />
                    <span>Super Kanban</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='Daily Stand-Up Meet'
                  isActive={pathname.startsWith('/admin/daily-standup')}
                >
                  <Link href='/admin/daily-standup'>
                    <Icons.users />
                    <span>Daily Stand-Up Meet</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip='Quotation Preparation'
                  isActive={pathname.startsWith('/admin/quotations')}
                >
                  <Link href='/admin/quotations'>
                    <Icons.billing />
                    <span>Quotation Preparation</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        )}

        {/* Internal User and Admin section */}
        {(user?.role === 'INTERNAL_USER' || user?.role === 'ADMIN') &&
          user?.role !== 'ADMIN' && (
            <SidebarGroup>
              <SidebarGroupLabel>Administration</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip='Internal Dashboard'
                    isActive={pathname.startsWith('/internal/dashboard')}
                  >
                    <Link href='/internal/dashboard'>
                      <Icons.dashboard />
                      <span>Dashboard</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip='Client Forms'
                    isActive={pathname.startsWith('/internal/client-forms')}
                  >
                    <Link href='/internal/client-forms'>
                      <Icons.post />
                      <span>Client Forms</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip='Support Requests'
                    isActive={pathname.startsWith('/admin/support-request')}
                  >
                    <Link href='/admin/support-request'>
                      <IconBell />
                      <span>Support Request</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip='Client Records'
                    isActive={pathname.startsWith('/admin/client-records')}
                  >
                    <Link href='/admin/client-records'>
                      <Icons.user />
                      <span>Client Records</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip='Super Kanban'
                    isActive={pathname.startsWith('/dashboard/admin-kanban')}
                  >
                    <Link href='/dashboard/admin-kanban'>
                      <Icons.kanban />
                      <span>Super Kanban</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>{' '}
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip='Daily Stand-Up Meet'
                    isActive={pathname.startsWith('/admin/daily-standup')}
                  >
                    <Link href='/admin/daily-standup'>
                      <Icons.users />
                      <span>Daily Stand-Up Meet</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>{' '}
              </SidebarMenu>
            </SidebarGroup>
          )}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <ClientOnly>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size='lg'
                    className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
                  >
                    {user && (
                      <div className='flex items-center gap-2'>
                        <Avatar className='h-8 w-8 rounded-lg'>
                          <AvatarFallback>
                            {user?.firstName?.[0]}
                            {user?.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className='grid flex-1 text-left text-sm leading-tight'>
                          <span className='truncate font-semibold'>
                            {user.firstName} {user.lastName}
                          </span>
                          <span className='truncate text-xs'>{user.email}</span>
                        </div>
                      </div>
                    )}
                    <IconChevronsDown className='ml-auto size-4' />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
                  side='bottom'
                  align='end'
                  sideOffset={4}
                >
                  <DropdownMenuLabel className='p-0 font-normal'>
                    <div className='px-1 py-1.5'>
                      {user && (
                        <div className='flex items-center gap-2'>
                          <Avatar className='h-8 w-8 rounded-lg'>
                            <AvatarFallback>
                              {user?.firstName?.[0]}
                              {user?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className='grid flex-1 text-left text-sm leading-tight'>
                            <span className='truncate font-semibold'>
                              {user.firstName} {user.lastName}
                            </span>
                            <span className='truncate text-xs'>
                              {user.email}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => router.push('/dashboard/profile')}
                    >
                      <IconUserCircle className='mr-2 h-4 w-4' />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <IconCreditCard className='mr-2 h-4 w-4' />
                      Billing
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <IconBell className='mr-2 h-4 w-4' />
                      Notifications
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <IconLogout className='mr-2 h-4 w-4' />
                    <span
                      onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' });
                        router.push('/auth/sign-in');
                      }}
                    >
                      Log out
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </ClientOnly>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
