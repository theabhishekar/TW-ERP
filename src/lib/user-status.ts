// @ts-nocheck
// User status enum to match Prisma schema
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'INACTIVE';

// User type with status information
export interface UserWithStatus {
  id: string;
  role: 'CLIENT' | 'INTERNAL_USER' | 'MANAGER' | 'ADMIN';
  status: UserStatus;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

/**
 * Check if a user is currently suspended
 */
export function isUserSuspended(user: UserWithStatus): boolean {
  return user.status === 'SUSPENDED';
}

/**
 * Check if a user is active
 */
export function isUserActive(user: UserWithStatus): boolean {
  return user.status === 'ACTIVE';
}

/**
 * Check if current user can manage the target user
 * ADMIN can manage MANAGER, INTERNAL_USER, and CLIENT
 * MANAGER can manage INTERNAL_USER and CLIENT
 * INTERNAL_USER and CLIENT cannot manage anyone
 */
export function canManageUser(
  currentUser: UserWithStatus,
  targetUser: UserWithStatus
): boolean {
  // Users cannot manage themselves for status changes
  if (currentUser.id === targetUser.id) {
    return false;
  }

  // Only ADMIN and MANAGER can manage users
  if (!['ADMIN', 'MANAGER'].includes(currentUser.role)) {
    return false;
  }

  // ADMIN can manage anyone except other ADMINs
  if (currentUser.role === 'ADMIN') {
    return targetUser.role !== 'ADMIN';
  }

  // MANAGER can manage INTERNAL_USER and CLIENT only
  if (currentUser.role === 'MANAGER') {
    return ['INTERNAL_USER', 'CLIENT'].includes(targetUser.role);
  }

  return false;
}

/**
 * Get the appropriate action for toggling user status
 */
export function getToggleAction(user: UserWithStatus): 'suspend' | 'activate' {
  return user.status === 'ACTIVE' ? 'suspend' : 'activate';
}

/**
 * Get the new status after toggle
 */
export function getNewStatus(currentStatus: UserStatus): UserStatus {
  return currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
}

/**
 * Check if current user can delete the target user
 * ADMIN can delete anyone except other ADMINs
 * MANAGER cannot delete CLIENT users
 */
export function canDeleteUser(
  currentUser: UserWithStatus,
  targetUser: UserWithStatus
): boolean {
  // Users cannot delete themselves
  if (currentUser.id === targetUser.id) {
    return false;
  }

  // Only ADMIN and MANAGER can delete users
  if (!['ADMIN', 'MANAGER'].includes(currentUser.role)) {
    return false;
  }

  // ADMIN can delete anyone except other ADMINs
  if (currentUser.role === 'ADMIN') {
    return targetUser.role !== 'ADMIN';
  }

  // MANAGER cannot delete CLIENT users - only INTERNAL_USER
  if (currentUser.role === 'MANAGER') {
    return targetUser.role === 'INTERNAL_USER';
  }

  return false;
}

/**
 * Check if current user can suspend/activate the target user
 * ADMIN can suspend/activate anyone except other ADMINs
 * MANAGER cannot suspend/activate CLIENT users
 */
export function canSuspendUser(
  currentUser: UserWithStatus,
  targetUser: UserWithStatus
): boolean {
  // Users cannot suspend themselves
  if (currentUser.id === targetUser.id) {
    return false;
  }

  // Only ADMIN and MANAGER can suspend users
  if (!['ADMIN', 'MANAGER'].includes(currentUser.role)) {
    return false;
  }

  // ADMIN can suspend anyone except other ADMINs
  if (currentUser.role === 'ADMIN') {
    return targetUser.role !== 'ADMIN';
  }

  // MANAGER cannot suspend CLIENT users - only INTERNAL_USER
  if (currentUser.role === 'MANAGER') {
    return targetUser.role === 'INTERNAL_USER';
  }

  return false;
}

/**
 * Get display-friendly role name
 */
export function getDisplayRole(role: string): string {
  switch (role) {
    case 'ADMIN':
      return 'Admin';
    case 'MANAGER':
      return 'Manager';
    case 'INTERNAL_USER':
      return 'Internal User';
    case 'CLIENT':
      return 'Client';
    default:
      return role;
  }
}

/**
 * Get display-friendly status name
 */
export function getDisplayStatus(status: UserStatus): string {
  switch (status) {
    case 'ACTIVE':
      return 'Active';
    case 'SUSPENDED':
      return 'Suspended';
    case 'INACTIVE':
      return 'Inactive';
    default:
      return status;
  }
}

/**
 * Get status badge color for UI
 */
export function getStatusBadgeVariant(
  status: UserStatus
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'ACTIVE':
      return 'default';
    case 'SUSPENDED':
      return 'destructive';
    case 'INACTIVE':
      return 'secondary';
    default:
      return 'outline';
  }
}
