/**
 * User Status Management System
 *
 * This system provides a cleaner interface for managing user access control
 * while keeping the existing isDisabled field in the database.
 * It centralizes all user status logic and makes it easier to manage.
 */

export type UserRole = 'CLIENT' | 'INTERNAL_USER' | 'MANAGER' | 'ADMIN';

export interface UserWithStatus {
  id: string;
  role: UserRole;
  isDisabled?: boolean;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
}

/**
 * Check if user is suspended/disabled
 */
export function isUserSuspended(user: UserWithStatus): boolean {
  return user.isDisabled === true;
}

/**
 * Check if user is active
 */
export function isUserActive(user: UserWithStatus): boolean {
  return user.isDisabled !== true;
}

/**
 * Get display role (for UI)
 */
export function getDisplayRole(user: UserWithStatus): string {
  const roleLabels = {
    CLIENT: 'Client',
    INTERNAL_USER: 'Internal User',
    MANAGER: 'Manager',
    ADMIN: 'Admin'
  };

  const baseLabel = roleLabels[user.role] || user.role;

  if (isUserSuspended(user)) {
    return `${baseLabel} (Suspended)`;
  }

  return baseLabel;
}

/**
 * Check if user has permission for an action
 */
export function hasPermission(
  user: UserWithStatus,
  requiredRole: UserRole
): boolean {
  // User must be active to have permissions
  if (isUserSuspended(user)) {
    return false;
  }

  // Role hierarchy: ADMIN > MANAGER > INTERNAL_USER > CLIENT
  const roleHierarchy = {
    CLIENT: 1,
    INTERNAL_USER: 2,
    MANAGER: 3,
    ADMIN: 4
  };

  const userLevel = roleHierarchy[user.role] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 0;

  return userLevel >= requiredLevel;
}

/**
 * Check if user can manage another user
 */
export function canManageUser(
  manager: UserWithStatus,
  target: UserWithStatus
): boolean {
  // Manager must be active
  if (isUserSuspended(manager)) {
    return false;
  }

  // Only MANAGER can suspend/activate CLIENT users
  if (manager.role === 'MANAGER' && target.role === 'CLIENT') {
    return true;
  }

  // ADMIN can manage everyone except other ADMINs
  if (manager.role === 'ADMIN' && target.role !== 'ADMIN') {
    return true;
  }

  return false;
}

/**
 * Check if user can create projects/orders
 */
export function canCreateProjects(user: UserWithStatus): boolean {
  return isUserActive(user);
}

/**
 * Check if user can access start journey
 */
export function canAccessStartJourney(user: UserWithStatus): boolean {
  return isUserActive(user);
}

/**
 * Check if user should see navigation item
 */
export function canAccessNavItem(
  user: UserWithStatus,
  itemTitle: string
): boolean {
  // Hide "Start journey" for suspended users
  if (itemTitle === 'Start journey' && isUserSuspended(user)) {
    return false;
  }

  // For CLIENT users: hide Dashboard, Product, Kanban, and Support
  if (user.role === 'CLIENT') {
    return !['Dashboard', 'Product', 'Kanban', 'Support'].includes(itemTitle);
  }

  return true;
}

/**
 * Get user status message for UI
 */
export function getUserStatusMessage(user: UserWithStatus): string | null {
  if (isUserSuspended(user)) {
    return 'Your account has been suspended. Please contact support for assistance.';
  }

  return null;
}

/**
 * Toggle user suspension status
 */
export function getToggleAction(user: UserWithStatus): 'suspend' | 'activate' {
  return isUserSuspended(user) ? 'activate' : 'suspend';
}

/**
 * Get action confirmation message
 */
export function getActionConfirmationMessage(user: UserWithStatus): string {
  const action = getToggleAction(user);
  const restriction =
    action === 'suspend'
      ? ' They will not be able to create projects or orders.'
      : '';

  return `Are you sure you want to ${action} this user?${restriction}`;
}
