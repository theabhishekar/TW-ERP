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

export function useCRMIntake(shouldCheck: boolean = true) {
  const [crmIntake, setCrmIntake] = useState<CRMIntakeData | null>(null);
  const [isLoading, setIsLoading] = useState(shouldCheck);
  const [error, setError] = useState<string | null>(null);

  const checkCRMIntakeStatus = async () => {
    if (!shouldCheck) {
      setIsLoading(false);
      return;
    }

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
  }, [shouldCheck]);

  const isCRMIntakeComplete = shouldCheck ? crmIntake !== null : true;

  return {
    crmIntake,
    isCRMIntakeComplete,
    isLoading,
    error,
    refreshCRMIntake: checkCRMIntakeStatus
  };
}
