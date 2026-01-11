// @ts-nocheck
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Wrench,
  ArrowRight,
  Factory,
  Truck,
  Shield,
  Clock,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import { useCurrentUser } from '@/hooks/use-current-user';
import CRMIntakeModal from '@/components/modal/crm-intake-modal';
import { useTheme } from 'next-themes';

export default function FabProPage() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const { theme } = useTheme();

  // Only check CRM intake for CLIENT users
  const shouldCheckCRM = user?.role === 'CLIENT';
  // Use CRM intake data directly from user object
  const isCRMIntakeComplete = shouldCheckCRM ? user?.crmIntake !== null : true;

  // CRM intake modal state
  const [showCRMIntakeModal, setShowCRMIntakeModal] = useState(false);

  const handleFabProClick = () => {
    // Admin, manager, and internal users can proceed without CRM intake
    if (
      user?.role === 'ADMIN' ||
      user?.role === 'MANAGER' ||
      user?.role === 'INTERNAL_USER'
    ) {
      router.push('/dashboard/start-journey?type=FAB_PRO&stage=select');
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
    router.push('/dashboard/start-journey?type=FAB_PRO&stage=select');
  };

  const handleCRMIntakeComplete = () => {
    setShowCRMIntakeModal(false);
    // Redirect to CRM intake form with return URL
    const returnUrl = encodeURIComponent('/dashboard/fab-pro');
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

        {/* Main FAB & MFG Button */}
        <div className='text-center'>
          <div className='mb-6 inline-flex h-32 w-32 items-center justify-center rounded-full bg-green-100 dark:bg-green-900'>
            <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
              FAB & MFG
            </div>
          </div>
          <h1
            className={`mb-4 text-4xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-black'}`}
          >
            Fabrication & Manufacturing
          </h1>
          <p
            className={`mx-auto max-w-2xl text-xl ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
          >
            Transform your validated designs into high-quality manufactured
            products with our comprehensive fabrication and manufacturing
            services
          </p>

          {/* Action Button */}
          <div className='mt-8'>
            <Button
              size='lg'
              className='bg-green-600 px-8 py-4 text-lg hover:bg-green-700'
              onClick={handleFabProClick}
            >
              <Wrench className='mr-3 h-6 w-6' />
              Fabrication & Manufacturing
            </Button>
          </div>
        </div>

        {/* Description Card */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-2xl'>
              <Factory className='h-6 w-6 text-green-600' />
              What is Fabrication & Manufacturing?
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <p
              className={`leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
            >
              Fabrication & Manufacturing (Fab & Mfg) is where your developed
              products come to life. We take your finalized designs and
              specifications to manufacture high-quality products at scale. Our
              end-to-end manufacturing process ensures quality, efficiency, and
              timely delivery.
            </p>

            <div className='mt-6 grid gap-6 md:grid-cols-2'>
              <div className='space-y-4'>
                <h3 className='flex items-center gap-2 text-lg font-semibold'>
                  <Wrench className='h-5 w-5 text-blue-500' />
                  Our Fabrication Services:
                </h3>
                <ul
                  className={`space-y-2 ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
                >
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>
                      <strong>Precision Manufacturing:</strong> State-of-the-art
                      equipment for accurate production
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>
                      <strong>Material Sourcing:</strong> Quality materials from
                      trusted suppliers
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>
                      <strong>Assembly Services:</strong> Complete product
                      assembly and testing
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-green-500' />
                    <span>
                      <strong>Custom Tooling:</strong> Specialized tools and
                      fixtures for your products
                    </span>
                  </li>
                </ul>
              </div>

              <div className='space-y-4'>
                <h3 className='flex items-center gap-2 text-lg font-semibold'>
                  <Shield className='h-5 w-5 text-purple-500' />
                  Why Choose Our Fab & Mfg Services?
                </h3>
                <ul
                  className={`space-y-2 ${theme === 'dark' ? 'text-gray-300' : 'text-black'}`}
                >
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-purple-500' />
                    <span>Rigorous quality control at every stage</span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-purple-500' />
                    <span>
                      Scalable manufacturing from prototypes to mass production
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-purple-500' />
                    <span>
                      Competitive pricing and transparent cost structure
                    </span>
                  </li>
                  <li className='flex items-start gap-2'>
                    <ArrowRight className='mt-1 h-4 w-4 flex-shrink-0 text-purple-500' />
                    <span>On-time delivery with real-time tracking</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Process Flow */}
            <div className='bg-muted/50 mt-8 rounded-lg border p-6'>
              <h3 className='mb-4 flex items-center gap-2 text-lg font-semibold'>
                <Clock className='h-5 w-5 text-orange-500' />
                Our Manufacturing Process:
              </h3>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-5'>
                <div className='text-center'>
                  <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900'>
                    <span className='font-bold text-green-600 dark:text-green-400'>
                      1
                    </span>
                  </div>
                  <h4 className='font-medium'>Order Review</h4>
                  <p className='text-sm text-gray-700 dark:text-gray-400'>
                    Specifications validation
                  </p>
                </div>
                <div className='text-center'>
                  <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900'>
                    <span className='font-bold text-green-600 dark:text-green-400'>
                      2
                    </span>
                  </div>
                  <h4 className='font-medium'>Order Confirmation</h4>
                  <p className='text-sm text-gray-700 dark:text-gray-400'>
                    Order approval & scheduling
                  </p>
                </div>
                <div className='text-center'>
                  <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900'>
                    <span className='font-bold text-green-600 dark:text-green-400'>
                      3
                    </span>
                  </div>
                  <h4 className='font-medium'>Manufacturing</h4>
                  <p className='text-sm text-gray-700 dark:text-gray-400'>
                    Fabrication & assembly
                  </p>
                </div>
                <div className='text-center'>
                  <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900'>
                    <span className='font-bold text-green-600 dark:text-green-400'>
                      4
                    </span>
                  </div>
                  <h4 className='font-medium'>Quality Check</h4>
                  <p className='text-sm text-gray-700 dark:text-gray-400'>
                    Testing & validation
                  </p>
                </div>
                <div className='text-center'>
                  <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900'>
                    <span className='font-bold text-green-600 dark:text-green-400'>
                      5
                    </span>
                  </div>
                  <h4 className='font-medium'>Delivery</h4>
                  <p className='text-sm text-gray-700 dark:text-gray-400'>
                    Packaging & shipping
                  </p>
                </div>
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
        journeyType='FAB_PRO'
      />
    </PageContainer>
  );
}
