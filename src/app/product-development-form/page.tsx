// @ts-nocheck
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/hooks/use-current-user';

export default function ProductDevelopmentFormPage() {
  const router = useRouter();
  const { user, loading: userLoading } = useCurrentUser();
  const shouldCheckCRM = user?.role === 'CLIENT';
  // Use CRM intake data directly from user object
  const isCRMIntakeComplete = shouldCheckCRM ? user?.crmIntake !== null : true;
  const isLoading = userLoading;

  useEffect(() => {
    // Don't redirect if still loading user data
    if (userLoading || (shouldCheckCRM && isLoading)) return;

    // Skip CRM requirement for admin and internal users
    if (user?.role === 'ADMIN' || user?.role === 'INTERNAL_USER') {
      return;
    }

    // For client users, check if CRM intake is complete
    if (user?.role === 'CLIENT' && !isCRMIntakeComplete) {
      // Redirect to CRM intake if not completed
      const returnUrl = encodeURIComponent('/product-development-form');
      router.push(`/crm-intake?returnUrl=${returnUrl}`);
    }
  }, [
    isCRMIntakeComplete,
    isLoading,
    userLoading,
    user,
    router,
    shouldCheckCRM
  ]);

  if ((shouldCheckCRM && isLoading) || userLoading) {
    return (
      <div className='container mx-auto px-4 py-10'>
        <div className='flex min-h-[400px] items-center justify-center'>
          <div className='text-center'>
            <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
            <p className='text-muted-foreground'>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Only show CRM requirement for client users
  if (
    !isCRMIntakeComplete &&
    user?.role !== 'ADMIN' &&
    user?.role !== 'INTERNAL_USER'
  ) {
    return (
      <div className='container mx-auto px-4 py-10'>
        <Card className='mx-auto max-w-3xl border-yellow-200 bg-yellow-50'>
          <CardHeader>
            <CardTitle className='text-yellow-800'>Profile Required</CardTitle>
            <CardDescription className='text-yellow-700'>
              Please complete your profile to access the product development
              form.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => {
                const returnUrl = encodeURIComponent(
                  '/product-development-form'
                );
                router.push(`/crm-intake?returnUrl=${returnUrl}`);
              }}
              className='bg-yellow-600 hover:bg-yellow-700'
            >
              Complete Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  return (
    <div className='container mx-auto px-4 py-10'>
      <Card className='mx-auto max-w-3xl'>
        <CardHeader>
          <CardTitle>Product Development Request</CardTitle>
          <CardDescription>
            Share your product development requirements and specifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-muted-foreground'>
            Product development form will be implemented here with specific
            fields for:
          </p>
          <ul className='text-muted-foreground mt-4 list-inside list-disc space-y-2 text-sm'>
            <li>Product concept and objectives</li>
            <li>Target market and users</li>
            <li>Technical requirements</li>
            <li>Development phases needed</li>
            <li>Expected deliverables</li>
            <li>Budget and timeline</li>
            <li>Reference materials upload</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
