// @ts-nocheck
'use client';

import { useEffect, useState } from 'react';
import { FloatingSupportButton } from '@/components/floating-support-button';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'CLIENT' | 'ADMIN' | 'INTERNAL';
}

export function ClientSupportWrapper() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData.user);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Only show the floating support button for CLIENT users
  if (loading || !user || user.role !== 'CLIENT') {
    return null;
  }

  return <FloatingSupportButton />;
}
