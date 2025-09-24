'use client';

import { useState, useEffect } from 'react';

interface CRMIntakeData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  organizationName?: string;
  userType: string;
  // Add other fields as needed
}

export function useCRMIntake() {
  const [crmIntake, setCrmIntake] = useState<CRMIntakeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkCRMIntakeStatus = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/crm-intake');

      if (!response.ok) {
        throw new Error('Failed to fetch CRM intake status');
      }

      const result = await response.json();
      setCrmIntake(result.data);
    } catch (err: any) {
      setError(err.message);
      setCrmIntake(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkCRMIntakeStatus();
  }, []);

  const isCRMIntakeComplete = crmIntake !== null;

  return {
    crmIntake,
    isCRMIntakeComplete,
    isLoading,
    error,
    refreshCRMIntake: checkCRMIntakeStatus
  };
}
