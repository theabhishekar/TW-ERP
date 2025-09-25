'use client';

import { useEffect, useState } from 'react';
import { UserRole } from '@prisma/client';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  isVerified: boolean;
}

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        console.log('useCurrentUser - Fetching user data');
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
        }
      } catch (error) {
        console.error('useCurrentUser - Failed to fetch user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return {
    user,
    loading,
    isClient: user?.role === 'CLIENT',
    isManager: user?.role === 'MANAGER',
    isAdmin: user?.role === 'ADMIN',
    isInternalUser: user?.role === 'INTERNAL_USER'
  };
}
