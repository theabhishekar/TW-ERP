// @ts-nocheck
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
    console.log('CRM Intake Hook - checkCRMIntakeStatus called');
    console.log('CRM Intake Hook - shouldCheck:', shouldCheck);

    if (!shouldCheck) {
      console.log('CRM Intake Hook - shouldCheck is false, skipping');
      setIsLoading(false);
      return;
    }

    try {
      console.log('CRM Intake Hook - Starting API call');
      setIsLoading(true);
      const response = await fetch('/api/crm-intake');
      console.log(
        'CRM Intake Hook - API response:',
        response.status,
        response.ok
      );

      if (!response.ok) {
        throw new Error('Failed to fetch CRM intake status');
      }

      const result = await response.json();
      console.log('CRM Intake Hook - API result:', result);
      setCrmIntake(result.data);
    } catch (err: any) {
      console.error('CRM Intake Hook - Error:', err);
      setError(err.message);
      setCrmIntake(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!shouldCheck) {
      setIsLoading(false);
      setCrmIntake(null);
      return;
    }

    checkCRMIntakeStatus();
  }, [shouldCheck]);

  const isCRMIntakeComplete = shouldCheck ? crmIntake !== null : true;

  console.log('CRM Intake Hook - Final values:');
  console.log('- shouldCheck:', shouldCheck);
  console.log('- crmIntake:', crmIntake);
  console.log('- isCRMIntakeComplete:', isCRMIntakeComplete);
  console.log('- isLoading:', isLoading);

  return {
    crmIntake,
    isCRMIntakeComplete,
    isLoading,
    error,
    refreshCRMIntake: checkCRMIntakeStatus
  };
}
