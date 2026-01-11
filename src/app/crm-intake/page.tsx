// @ts-nocheck
import { Suspense } from 'react';
import CRMIntakeClient from './crm-intake-client';

export default function CRMIntakePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <CRMIntakeClient />
    </Suspense>
  );
}
