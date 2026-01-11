// @ts-nocheck
'use client';

import { useEffect, useState } from 'react';
import { UserRole } from '@prisma/client';

// Extend the Window interface to include our custom event
declare global {
  interface WindowEventMap {
    crmIntakeCompleted: CustomEvent;
  }
}

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  isVerified: boolean;
  crmIntake?: any; // Include CRM intake data
}

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      console.log('useCurrentUser - Fetching user data');
      setLoading(true);
      const response = await fetch('/api/auth/me');
      console.log('useCurrentUser - Response:', response.status, response.ok);

      if (response.ok) {
        const userData = await response.json();
        console.log('useCurrentUser - Raw user data:', userData);

        // The API returns user data nested in a 'user' property
        const user = userData.user || userData;
        console.log('useCurrentUser - Setting user:', user);
        setUser(user);
      } else {
        console.log('useCurrentUser - Response not ok:', response.status);
        setUser(null);
      }
    } catch (error) {
      console.error('useCurrentUser - Failed to fetch user:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();

    // Listen for CRM intake completion events
    const handleCRMIntakeCompleted = () => {
      console.log(
        'useCurrentUser - CRM intake completed, refreshing user data'
      );
      fetchUser();
    };

    // Only add event listeners on the client side
    if (typeof window !== 'undefined') {
      window.addEventListener('crmIntakeCompleted', handleCRMIntakeCompleted);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener(
          'crmIntakeCompleted',
          handleCRMIntakeCompleted
        );
      }
    };
  }, []);

  return {
    user,
    loading,
    isClient: user?.role === 'CLIENT',
    isManager: user?.role === 'MANAGER',
    isAdmin: user?.role === 'ADMIN',
    isInternalUser: user?.role === 'INTERNAL_USER',
    refreshUser: fetchUser
  };
}
