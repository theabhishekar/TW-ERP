// @ts-nocheck
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Lightbulb,
  ArrowRight,
  Zap,
  Target,
  Cog,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import { useCurrentUser } from '@/hooks/use-current-user';
import CRMIntakeModal from '@/components/modal/crm-intake-modal';
import { useTheme } from 'next-themes';

export default function ProductDevelopmentPage() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const { theme } = useTheme();

  // Only check CRM intake for CLIENT users
  const shouldCheckCRM = user?.role === 'CLIENT';
  // Use CRM intake data directly from user object
  const isCRMIntakeComplete = shouldCheckCRM ? user?.crmIntake !== null : true;

  // CRM intake modal state
  const [showCRMIntakeModal, setShowCRMIntakeModal] = useState(false);

  const handleProductDevelopmentClick = () => {
    // Admin, manager, and internal users can proceed without CRM intake
    if (
      user?.role === 'ADMIN' ||
      user?.role === 'MANAGER' ||
      user?.role === 'INTERNAL_USER'
    ) {
      router.push('/dashboard/start-journey?type=PD&stage=select');
      return;
    }

    // Only check CRM completion for CLIENT users
    if (user?.role === 'CLIENT') {
      if (!isCRMIntakeComplete) {
        setShowCRMIntakeModal(true);
        return;
      }
    }

    // Proceed to journey
    router.push('/dashboard/start-journey?type=PD&stage=select');
  };

  const handleCRMIntakeComplete = () => {
    setShowCRMIntakeModal(false);
    // Redirect to CRM intake form with return URL
    const returnUrl = encodeURIComponent('/dashboard/product-development');
    router.push(`/crm-intake?returnUrl=${returnUrl}`);
  };

  const handleCRMIntakeModalClose = () => {
    setShowCRMIntakeModal(false);
  };
  return (
    <PageContainer scrollable>
      <div className='mx-auto w-full max-w-4xl space-y-8 py-8'>
        {/* Header with Back Button */}
        <div className='flex justify-start'>
          <Link href='/dashboard/user-dashboard'>
            <Button
              variant='outline'
              size='sm'
              className='flex items-center justify-center p-2'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
          </Link>
        </div>

        {/* Main PD Button */}
        <div className='text-center'>
          <div className='mb-6 inline-flex h-32 w-32 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900'>
            <div className='text-6xl font-bold text-blue-600 dark:text-blue-400'>
              PD
            </div>
          </div>
          <h1
            className={`mb-4 text-4xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-black'}`}
          >
            Product Development
          </h1>
          <p
            className={`mx-auto max-w-2xl text-xl ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
          >
            Transform your innovative ideas into market-ready products through
            our comprehensive development process
          </p>

          {/* Action Button */}
          <div className='mt-8'>
            <Button
              size='lg'
              className='bg-blue-600 px-8 py-4 text-lg hover:bg-blue-700'
              onClick={handleProductDevelopmentClick}
            >
              <Lightbulb className='mr-3 h-6 w-6' />
              Product Development
            </Button>
          </div>
        </div>

        {/* Description Card */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-2xl'>
              <Lightbulb className='h-6 w-6 text-blue-600' />
              What is Product Development?
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <p
              className={`leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
            >
              Product Development (PD) is a comprehensive journey that takes
              your ideas from concept to market-ready products. Our structured
              approach ensures that every aspect of your product is carefully
              planned, designed, and validated before moving to production.
            </p>

            <div className='mt-6 grid gap-6 md:grid-cols-2'>
              <div className='space-y-4'>
                <h3 className='flex items-center gap-2 text-lg font-semibold'>
                  <Zap className='h-5 w-5 text-yellow-500' />
                  Our PD Process Includes:
                </h3>
                <ul
                  className={`space-y-2 ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
                >
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-blue-500' />
                    <span>
                      <strong>Ideation & Concept Development:</strong> Turn your
                      ideas into viable product concepts
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-blue-500' />
                    <span>
                      <strong>Proof of Concept (POC):</strong> Validate
                      technical feasibility and market potential
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-blue-500' />
                    <span>
                      <strong>MVP Development:</strong> Create a minimum viable
                      product for testing
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-blue-500' />
                    <span>
                      <strong>Production-Ready Design:</strong> Finalize design
                      for manufacturing
                    </span>
                  </li>
                </ul>
              </div>

              <div className='space-y-4'>
                <h3 className='flex items-center gap-2 text-lg font-semibold'>
                  <Target className='h-5 w-5 text-green-500' />
                  Why Choose Our PD Services?
                </h3>
                <ul
                  className={`space-y-2 ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
                >
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>Expert guidance through every development stage</span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>Risk mitigation through thorough validation</span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>Cost-effective iterative development approach</span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>Seamless transition to production</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CRM Intake Modal */}
      <CRMIntakeModal
        isOpen={showCRMIntakeModal}
        onClose={handleCRMIntakeModalClose}
        onComplete={handleCRMIntakeComplete}
        journeyType='PD'
      />
    </PageContainer>
  );
}
