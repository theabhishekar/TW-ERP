// @ts-nocheck
import { UserRole } from '@prisma/client';

/**
 * Utility functions for checking user roles
 * These functions are safe to use in both client and server components
 */

export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'ADMIN' || userRole === 'MANAGER';
}

export function isInternal(userRole: UserRole): boolean {
  return (
    userRole === 'ADMIN' ||
    userRole === 'MANAGER' ||
    userRole === 'INTERNAL_USER'
  );
}

export function isClient(userRole: UserRole): boolean {
  return userRole === 'CLIENT';
}
